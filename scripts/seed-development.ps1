$ErrorActionPreference = 'Stop'
$apiBase = if ($env:API_ORIGIN) { $env:API_ORIGIN } else { 'http://localhost:8080' }
$slug = 'development-fixture-synthetic-anomaly'

$payload = @{
  slug = $slug
  title = 'Development fixture: synthetic anomaly record'
  summary = 'A clearly labeled local fixture used to verify the published anomaly flow. This is not a real-world incident or evidence claim.'
  body_markdown = "# Development fixture`n`nThis record exists only for local UI and API verification. It does not describe a real incident, model behavior, or measured event.`n`nRemove it before production deployment."
  canonical_url = 'https://example.com/the-human-protocol-development-fixture'
  publisher = 'The Human Protocol — development fixture'
  source_title = 'Synthetic development fixture (not a real source)'
  evidence_type = 'submission'
  evidence_summary = 'Synthetic record created locally to verify draft, review, publication, list, and detail transitions. It must not be treated as evidence.'
  category = 'development-fixture'
  environment = 'Local development database only'
  observed_behavior = 'No real behavior was observed. This entry exists to exercise the published-record interface.'
  context = 'Created by scripts/seed-development.ps1 for local integration testing.'
  alternative_explanations = 'This is a synthetic fixture, not an observed anomaly.'
  model_name = 'not applicable — synthetic fixture'
} | ConvertTo-Json
$payloadBytes = [System.Text.Encoding]::UTF8.GetBytes($payload)

Write-Host "Creating development fixture: $slug"
$created = Invoke-RestMethod -Uri "$apiBase/api/v1/admin/anomalies" -Method Post -ContentType 'application/json; charset=utf-8' -Body $payloadBytes
$created | ConvertTo-Json -Depth 5

Write-Host 'Moving fixture to review...'
$reviewed = Invoke-RestMethod -Uri "$apiBase/api/v1/admin/anomalies/$slug/review" -Method Post
$reviewed | ConvertTo-Json -Depth 5

Write-Host 'Publishing fixture for local UI verification...'
$published = Invoke-RestMethod -Uri "$apiBase/api/v1/admin/anomalies/$slug/publish" -Method Post
$published | ConvertTo-Json -Depth 5

Write-Host "Published local fixture. View: http://localhost:4321/anomalies/$slug" -ForegroundColor Green
