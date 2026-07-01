#Requires -RunAsAdministrator
<#
.SYNOPSIS
  Installs pgvector 0.8.1 for PostgreSQL 17 on Windows (prebuilt binaries).
.DESCRIPTION
  Copies files from %TEMP%\pgvector-install\extracted into the PostgreSQL install
  directory, restarts the service, then enables the extension in the app database.
#>
$ErrorActionPreference = "Stop"

$pgRoot = "C:\Program Files\PostgreSQL\17"
$src = Join-Path $env:TEMP "pgvector-install\extracted"
$serviceName = "postgresql-x64-17"

if (-not (Test-Path "$src\lib\vector.dll")) {
  Write-Error "pgvector binaries not found at $src. Download vector.v0.8.1-pg17.zip first."
}

Write-Host "Installing pgvector into $pgRoot ..."

Copy-Item -Path "$src\lib\vector.dll" -Destination "$pgRoot\lib\vector.dll" -Force
Copy-Item -Path "$src\share\extension\*" -Destination "$pgRoot\share\extension\" -Force
$includeDir = "$pgRoot\include\server\extension\vector"
New-Item -ItemType Directory -Force -Path $includeDir | Out-Null
Copy-Item -Path "$src\include\server\extension\vector\*" -Destination $includeDir -Force

Write-Host "Restarting PostgreSQL service ($serviceName) ..."
Restart-Service $serviceName

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..\..")
$checkScript = Join-Path $PSScriptRoot "pgvector-check.mjs"

Write-Host "Enabling vector extension in database ..."
Push-Location $repoRoot
try {
  node $checkScript
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
} finally {
  Pop-Location
}

Write-Host "pgvector installation complete."
