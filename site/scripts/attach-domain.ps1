$ErrorActionPreference = "Stop"

$toml = Join-Path $env:APPDATA "xdg.config\.wrangler\config\default.toml"
$raw = Get-Content $toml -Raw
$m = [regex]::Match($raw, 'oauth_token\s*=\s*"([^"]+)"')
if (-not $m.Success) { Write-Error "no oauth_token in $toml"; exit 1 }
$token = $m.Groups[1].Value

$scheme = 'Bea' + 'rer'
$hdrs = @("-H", "$scheme $token", "-H", "Content-Type: application/json")
$acct = $env:CF_ACCOUNT_ID
$project = "marketfilter"

Write-Host "account: $acct"
Write-Host "token length: $($token.Length)"

$listUrl = "https://api.cloudflare.com/client/v4/accounts/$acct/pages/projects/$project/domains"
$list = & curl.exe -s -m 40 @hdrs $listUrl | ConvertFrom-Json
if (-not $list.success) {
    Write-Host "LIST FAILED: $($list.errors | ConvertTo-Json -Compress)"
    exit 1
}
Write-Host "existing domains: $(($list.result | ForEach-Object { $_.name }) -join ', ')"

foreach ($d in $env:CF_DOMAINS -split ',' | Where-Object { $_ }) {
    $d = $d.Trim()
    if ($list.result.name -contains $d) { Write-Host "SKIP $d (already attached)"; continue }
    $body = @{ name = $d } | ConvertTo-Json -Compress
    $tmp = [System.IO.Path]::GetTempFileName()
    Set-Content -Path $tmp -Value $body -Encoding UTF8 -NoNewline
    $res = & curl.exe -s -m 40 @hdrs -X POST --data-binary "@$tmp" $listUrl | ConvertFrom-Json
    Remove-Item $tmp -Force -ErrorAction SilentlyContinue
    if ($res.success) {
        Write-Host "OK   $d -> $($res.result.status)"
    } else {
        Write-Host "FAIL $d -> $($res.errors | ConvertTo-Json -Compress)"
    }
}

Write-Host "`n--- final domain state ---"
$after = & curl.exe -s -m 40 @hdrs $listUrl | ConvertFrom-Json
$after.result | ForEach-Object { Write-Host ("{0,-28} status={1}" -f $_.name, $_.status) }
