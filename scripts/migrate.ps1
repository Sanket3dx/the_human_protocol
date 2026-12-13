$ErrorActionPreference = 'Stop'

function Invoke-UpMigration($path) {
  $lines = Get-Content $path
  $up = ($lines | Select-String -Pattern '^-- \+goose Up$').LineNumber
  $down = ($lines | Select-String -Pattern '^-- \+goose Down$').LineNumber
  ($lines[($up)..($down - 2)] -join "`n") | docker compose exec -T postgres psql -U humanprotocol -d humanprotocol -v ON_ERROR_STOP=1
}

$hasSources = docker compose exec -T postgres psql -U humanprotocol -d humanprotocol -tAc "SELECT to_regclass('public.sources')"
if ($null -eq $hasSources -or $hasSources.Trim() -ne 'sources') {
  Invoke-UpMigration 'backend/migrations/00001_initial.sql'
  Write-Output 'Initial migration applied.'
}

$hasEventDate = docker compose exec -T postgres psql -U humanprotocol -d humanprotocol -tAc "SELECT 1 FROM information_schema.columns WHERE table_name = 'anomalies' AND column_name = 'event_date'"
if ($null -eq $hasEventDate -or $hasEventDate.Trim() -ne '1') {
  Invoke-UpMigration 'backend/migrations/00002_anomaly_dates.sql'
  Write-Output 'Anomaly migration applied.'
}
