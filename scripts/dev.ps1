$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot

function Test-PortInUse([int] $port) {
  return $null -ne (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
}

Write-Host 'Starting PostgreSQL...' -ForegroundColor Cyan
docker compose -f (Join-Path $repoRoot 'docker-compose.yml') up -d postgres

Write-Host 'Applying local migrations...' -ForegroundColor Cyan
powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $repoRoot 'scripts\migrate.ps1')

$apiCommand = "Set-Location -LiteralPath '$(Join-Path $repoRoot 'backend')'; go run ./cmd/server"
$astroCli = Join-Path $repoRoot 'apps\web\node_modules\astro\astro.js'
$webRoot = Join-Path $repoRoot 'apps\web'
$webCommand = "Set-Location -LiteralPath '$webRoot'; node '$astroCli' dev --host 127.0.0.1"
$apiProcess = $null
$webProcess = $null

if (Test-PortInUse 8080) {
  Write-Host 'API already running on http://localhost:8080; reusing it.' -ForegroundColor Yellow
} else {
  $apiProcess = Start-Process powershell -ArgumentList '-NoProfile', '-NoExit', '-Command', $apiCommand -PassThru
}

if (Test-PortInUse 4321) {
  Write-Host 'Web server already running on http://localhost:4321; reusing it.' -ForegroundColor Yellow
} else {
  $webProcess = Start-Process powershell -ArgumentList '-NoProfile', '-NoExit', '-Command', $webCommand -PassThru
}

Write-Host ''
Write-Host 'Human Protocol development environment is running.' -ForegroundColor Green
Write-Host 'API:  http://localhost:8080'
Write-Host 'Web:  http://localhost:4321'
Write-Host 'Close this launcher to stop the API and web processes.'

try {
  while ($true) {
    if ($apiProcess -and $apiProcess.HasExited) { break }
    if ($webProcess -and $webProcess.HasExited) { break }
    Start-Sleep -Seconds 1
  }
} finally {
  foreach ($process in @($apiProcess, $webProcess)) {
    if ($process -and -not $process.HasExited) {
      Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
    }
  }
}
