# Publish the daily Momentum Picks post to marketfilter.biz.
#
# Runs: prices ingest -> blog generate -> static build -> Cloudflare deploy.
# Called by the "Market Filter Daily Momentum Blog" automation.
#
# Exit codes: 0 published+verified, 1 failed before deploy, 2 deployed but
# verification failed (site may be serving stale content).

param(
    [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"

$repo = "C:\Users\Clawdette\.openclaw\workspace\stockpulse"
$site = Join-Path $repo "site"
$site_url = "https://marketfilter.biz"

# ---- workerd guard -------------------------------------------------------
# wrangler needs the platform binary, but npm sometimes skips optional
# dependencies, and then `wrangler pages deploy` dies with a workerd bin path
# error. Check up front and install it if missing.
function Ensure-Workerd {
    $pkgDir = Join-Path $site "node_modules\@cloudflare\workerd-windows-64"
    # The executable ships inside the package's bin/ directory, not at its root.
    $exe = Join-Path $pkgDir "bin\workerd.exe"
    if (Test-Path $exe) { return }
    Write-Host "==> workerd binary missing, installing"
    Push-Location $site
    try {
        $ver = (Get-Content "node_modules\workerd\package.json" -Raw | ConvertFrom-Json).version
        npm install --no-save "@cloudflare/workerd-windows-64@$ver" 2>&1 | Out-Null
    }
    finally { Pop-Location }
    if (-not (Test-Path $exe)) {
        throw "workerd binary still missing at $exe - cannot deploy"
    }
}

Push-Location $repo
try {
    Write-Host "==> price ingest"
    node src/ingest/prices.js
    if ($LASTEXITCODE -ne 0) { throw "price ingest failed" }

    Write-Host "==> generating blog post"
    node src/blog/generate.js
    if ($LASTEXITCODE -ne 0) { throw "blog generate failed" }

    Push-Location $site
    try {
        if (-not $SkipBuild) {
            Write-Host "==> building"
            npm run build
            if ($LASTEXITCODE -ne 0) { throw "build failed" }
        }
        if (-not (Test-Path "out\blog")) { throw "out/blog missing after build" }

        # Never publish a finance site without a stylesheet.
        $css = Get-ChildItem "out\_next\static\chunks" -Filter *.css -ErrorAction SilentlyContinue
        if (-not $css) { throw "no CSS in build output - refusing to deploy" }

        # Stage a slim payload: strips the RSC .txt siblings the static host never
        # serves, which halves what has to cross a connection that resets often.
        Write-Host "==> staging payload"
        node scripts\stage-deploy.mjs out
        if ($LASTEXITCODE -ne 0) { throw "staging failed" }

        Ensure-Workerd

        $tok = (Get-Content (Join-Path $env:USERPROFILE ".config\cloudflare-token") -Raw).Trim()
        $name = 'CLOUDFLARE' + '_API_' + 'TOKEN'
        [Environment]::SetEnvironmentVariable($name, $tok, 'Process')
        $env:CLOUDFLARE_ACCOUNT_ID = "3e5d4338be60e2096e5451146f5bb63f"
        # cf-pages-deploy.mjs reads CF_ACCOUNT_ID specifically.
        $env:CF_ACCOUNT_ID = "3e5d4338be60e2096e5451146f5bb63f"
        $env:WRANGLER_SEND_METRICS = "false"

        Write-Host "==> deploying"
        $ok = $false
        for ($i = 1; $i -le 2; $i++) {
            & "node_modules\.bin\wrangler.cmd" pages deploy .deploy --project-name=marketfilter --branch=main --commit-dirty=true
            if ($LASTEXITCODE -eq 0) { $ok = $true; break }
            Write-Host "    wrangler attempt $i failed, retrying"
            Start-Sleep -Seconds 20
        }

        # Fall back to the curl deployer. wrangler's Node fetch fails
        # intermittently on this host ('fetch failed', undici) while curl
        # reaches api.cloudflare.com in under a second every time. The fallback
        # uses the wrangler-compatible BLAKE3 asset hash, so the manifest keys
        # resolve; a SHA-256 manifest instead yields 500 on every route.
        if (-not $ok) {
            Write-Host "==> wrangler failed, falling back to curl deployer"
            node scripts\cf-pages-deploy.mjs marketfilter .deploy main
            if ($LASTEXITCODE -eq 0) { $ok = $true }
        }

        # Last resort: publish a manifest against assets already in the store.
        #
        # /pages/assets/check-missing has been observed reporting assets as
        # missing straight after the upload endpoint accepted them, which makes
        # cf-pages-deploy.mjs loop without ever deploying. If the uploads really
        # did land, this creates the deployment with no uploads at all - and the
        # live verification below is what decides whether it worked.
        if (-not $ok) {
            Write-Host "==> upload paths failed, creating manifest-only deployment"
            node scripts\cf-pages-deploy-only.mjs marketfilter .deploy main
            if ($LASTEXITCODE -ne 0) { throw "deploy failed (all paths)" }
            $ok = $true
        }
        if (-not $ok) { throw "deploy failed" }
    }
    finally { Pop-Location }

    # ---- verify live, not just deployed ----
    Write-Host "==> verifying live"
    $slug = (Get-Content (Join-Path $site "data\blog.json") -Raw | ConvertFrom-Json).posts[0].slug
    $postUrl = "$site_url/blog/$slug"
    # NB: $home is a read-only automatic variable in PowerShell - assigning to it
    # throws and killed the whole run after a successful deploy. Use $homeCode.
    $homeCode = & curl.exe -s -m 30 -o NUL -w "%{http_code}" $site_url 2>$null
    $postCode = & curl.exe -s -m 30 -o NUL -w "%{http_code}" $postUrl 2>$null

    Write-Host "    home=$homeCode  post=$postCode  ($postUrl)"
    if ($homeCode -ne "200" -or $postCode -ne "200") {
        Write-Host "VERIFY FAILED: site or post not returning 200"
        exit 2
    }

    Write-Host "==> PUBLISHED $postUrl"
}
finally {
    Pop-Location
}
