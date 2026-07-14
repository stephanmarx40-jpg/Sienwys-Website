$ErrorActionPreference = "Stop"
$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$destination = Join-Path $root "sienwys-source.zip"
$staging = Join-Path $env:TEMP ("sienwys-source-" + [guid]::NewGuid().ToString())

New-Item -ItemType Directory -Force -Path $staging | Out-Null
robocopy $root $staging /E /XD node_modules .next .git coverage test-results playwright-report ".pnpm-store" /XF ".env" "*.log" "tsconfig.tsbuildinfo" "*.zip" | Out-Null
if (Test-Path (Join-Path $staging "public\uploads")) {
  Get-ChildItem (Join-Path $staging "public\uploads") -Force | Where-Object { $_.Name -ne ".gitkeep" } | Remove-Item -Recurse -Force
}
if (Test-Path (Join-Path $staging "private\uploads")) {
  Get-ChildItem (Join-Path $staging "private\uploads") -Force | Where-Object { $_.Name -ne ".gitkeep" } | Remove-Item -Recurse -Force
}
if (Test-Path $destination) { Remove-Item -LiteralPath $destination -Force }
Compress-Archive -Path (Join-Path $staging "*") -DestinationPath $destination -Force
Remove-Item -LiteralPath $staging -Recurse -Force
Write-Host "Created $destination"
