# Deploy MarketFilter to Cloudflare Pages
# Token is read from disk and passed to wrangler via env var.
# The token is never printed by this script.

$ErrorActionPreference = "Stop"

$tokenPath = Join-Path $env:USERPROFILE ".config\cloudflare-token"
$accountPath = Join-Path $env:USERPROFILE ".config\cloudflare-account"

if (-not (Test-Path $tokenPath)) {
    Write-Error "No token at $tokenPath - create it first."
    exit 1
}

$env:CLOUDFLARE_API_TOKEN = (Get-Content $tokenPath -Raw).Trim()
if (Test-Path $accountPath) {
    $env:CLOUDFLARE_ACCOUNT_ID = (Get-Content $accountPath -Raw).Trim()
}
$env:WRANGLER_SEND_METRICS = "false"

$siteDir = Join-Path $PSScriptRoot ".."
Push-Location $siteDir

try {
    Write-Host "==> Building static export" -ForegroundColor Cyan
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "build failed" }

    if (-not (Test-Path "out\index.html")) { throw "out\index.html missing - build did not produce a static export" }

    Write-Host "==> Ensuring Pages project exists" -ForegroundColor Cyan
    & "node_modules\.bin\wrangler.cmd" pages project create marketfilter --production-branch=main 2>&1 |
        Where-Object { $_ -notmatch "already exists" } | Write-Host

    Write-Host "==> Deploying to Cloudflare Pages" -ForegroundColor Cyan
    & "node_modules\.bin\wrangler.cmd" pages deploy out --project-name=marketfilter --branch=main --commit-dirty=true
    if ($LASTEXITCODE -ne 0) { throw "deploy failed" }
}
finally {
    Pop-Location
    Remove-Item Env:\CLOUDFLARE_API_TOKEN -ErrorAction SilentlyContinue
}
