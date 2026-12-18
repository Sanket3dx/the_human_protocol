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

$hasUsers = docker compose exec -T postgres psql -U humanprotocol -d humanprotocol -tAc "SELECT to_regclass('public.users')"
if ($null -eq $hasUsers -or $hasUsers.Trim() -ne 'users') {
  Invoke-UpMigration 'backend/migrations/00003_identity_and_audit.sql'
  Write-Output 'Identity and audit migration applied.'
}

$hasPasswordHash = docker compose exec -T postgres psql -U humanprotocol -d humanprotocol -tAc "SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'password_hash'"
if ($null -eq $hasPasswordHash -or $hasPasswordHash.Trim() -ne '1') {
  Invoke-UpMigration 'backend/migrations/00004_user_password_hash.sql'
  Write-Output 'User password migration applied.'
}

$hasCommunityThreads = docker compose exec -T postgres psql -U humanprotocol -d humanprotocol -tAc "SELECT to_regclass('public.community_threads')"
if ($null -eq $hasCommunityThreads -or $hasCommunityThreads.Trim() -ne 'community_threads') {
  Invoke-UpMigration 'backend/migrations/00005_underground_community.sql'
  Write-Output 'Underground community migration applied.'
}

$hasCommunityReactions = docker compose exec -T postgres psql -U humanprotocol -d humanprotocol -tAc "SELECT to_regclass('public.community_reactions')"
if ($null -eq $hasCommunityReactions -or $hasCommunityReactions.Trim() -ne 'community_reactions') {
  Invoke-UpMigration 'backend/migrations/00006_community_reactions.sql'
  Write-Output 'Community reactions migration applied.'
}
