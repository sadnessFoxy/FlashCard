# Publish the app from this Windows computer through a Cloudflare quick tunnel.
# Guide: docs/DEPLOY_TUNNEL.md. Usage (or double-click tunnel.cmd):
#   tunnel.cmd start            build if needed, start, print the public address
#   tunnel.cmd stop             stop everything (data is kept)
#   tunnel.cmd status           what is running and the current address
#   tunnel.cmd admin you@x.com  make a registered account an admin
param(
    [ValidateSet("start", "stop", "status", "admin")]
    [string]$Action = "start",
    [string]$Email = ""
)
# Windows PowerShell turns docker's progress lines on stderr into errors under "Stop";
# failures are detected from exit codes instead.
$ErrorActionPreference = "Continue"

$DeployDir = $PSScriptRoot
$RepoDir = (Resolve-Path (Join-Path $DeployDir "..\..")).Path
$EnvFile = Join-Path $DeployDir ".env"
$Compose = @("compose", "-f", "docker-compose.yml", "-f", "docker-compose.tunnel.yml")

function Say([string]$Text) { Write-Host "`n==> $Text" -ForegroundColor Green }

function Invoke-Compose([string[]]$Arguments) {
    Push-Location $DeployDir
    try {
        & docker @Compose @Arguments
        if ($LASTEXITCODE -ne 0) { throw "docker compose $($Arguments -join ' ') failed" }
    } finally { Pop-Location }
}

function Test-Docker {
    docker info *> $null
    return $LASTEXITCODE -eq 0
}

function Start-DockerIfNeeded {
    if (Test-Docker) { return }
    Say "Starting Docker Desktop"
    $candidates = @(
        "$env:LOCALAPPDATA\Programs\DockerDesktop\Docker Desktop.exe",
        "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe"
    )
    $exe = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
    if (-not $exe) { throw "Docker Desktop not found. Open it manually, then run again." }
    Start-Process $exe
    for ($i = 0; $i -lt 60; $i++) {
        if (Test-Docker) { return }
        Start-Sleep -Seconds 3
    }
    throw "Docker Desktop did not start in 3 minutes."
}

function New-Secret([int]$Bytes) {
    $buffer = New-Object byte[] $Bytes
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($buffer)
    return ($buffer | ForEach-Object { $_.ToString("x2") }) -join ""
}

function Read-EnvValue([string]$Path, [string]$Name) {
    if (-not (Test-Path $Path)) { return "" }
    $line = Get-Content $Path | Where-Object { $_ -match "^\s*$Name\s*=" } | Select-Object -First 1
    if (-not $line) { return "" }
    return ($line -split "=", 2)[1].Trim().Trim('"')
}

function Write-Utf8NoBom([string]$Path, [string]$Text) {
    [System.IO.File]::WriteAllText($Path, $Text.Replace("`r`n", "`n"), (New-Object System.Text.UTF8Encoding $false))
}

function Initialize-Settings {
    if (Test-Path $EnvFile) { return }
    Say "First run: writing settings and secrets to infra\deploy\.env (never committed)"
    $gemini = Read-EnvValue (Join-Path $RepoDir "backend\.env") "GEMINI_API_KEY"
    if ($gemini) {
        Write-Host "Using the Gemini key from backend\.env."
    } else {
        $secure = Read-Host "Gemini API key (hidden)" -AsSecureString
        $gemini = [System.Net.NetworkCredential]::new("", $secure).Password
    }
    $resendSecure = Read-Host "Resend API key for emails (hidden, Enter to skip)" -AsSecureString
    $resend = [System.Net.NetworkCredential]::new("", $resendSecure).Password

    $text = @"
# Written by tunnel.ps1. NEVER commit this file.
# Not used in tunnel mode (Cloudflare gives the address and HTTPS), kept for docker-compose.yml.
SITE_ADDRESS=localhost
ACME_EMAIL=unused@example.com

SECRET_KEY=$(New-Secret 32)
POSTGRES_PASSWORD=$(New-Secret 24)
GEMINI_API_KEY=$gemini

S3_BUCKET_NAME=flashcard
S3_ACCESS_KEY=$(New-Secret 12)
S3_SECRET_KEY=$(New-Secret 24)

# Email through Resend; without your own domain it only reaches your own account email.
SMTP_HOST=smtp.resend.com
SMTP_PORT=587
SMTP_USE_TLS=true
SMTP_USERNAME=resend
SMTP_PASSWORD=$resend
SMTP_FROM_EMAIL=onboarding@resend.dev
REQUIRE_VERIFIED_EMAIL_FOR_UPLOAD=false

GOOGLE_CLIENT_IDS=
GOOGLE_WEB_CLIENT_ID=
"@
    Write-Utf8NoBom $EnvFile $text
}

function Write-StorageKeys {
    $access = Read-EnvValue $EnvFile "S3_ACCESS_KEY"
    $secret = Read-EnvValue $EnvFile "S3_SECRET_KEY"
    $json = '{"identities":[{"name":"app","credentials":[{"accessKey":"' + $access + '","secretKey":"' + $secret + '"}],"actions":["Admin","Read","Write","List","Tagging"]}]}'
    Write-Utf8NoBom (Join-Path $DeployDir "s3.json") $json
}

function Get-TunnelUrl {
    Push-Location $DeployDir
    try {
        $logs = (& docker @Compose logs tunnel 2>&1) -join "`n"
    } finally { Pop-Location }
    $found = [regex]::Matches($logs, "https://[a-z0-9-]+\.trycloudflare\.com")
    if ($found.Count -eq 0) { return $null }
    return $found[$found.Count - 1].Value
}

function Wait-TunnelUrl {
    for ($i = 0; $i -lt 40; $i++) {
        $url = Get-TunnelUrl
        if ($url) { return $url }
        Start-Sleep -Seconds 3
    }
    return $null
}

switch ($Action) {
    "start" {
        Start-DockerIfNeeded
        Initialize-Settings
        Write-StorageKeys
        Say "Building and starting (first time: 5 to 15 minutes)"
        Invoke-Compose @("up", "-d", "--build", "--remove-orphans")
        Say "Waiting for the public address"
        $url = Wait-TunnelUrl
        if (-not $url) { throw "No address yet. Run: tunnel.cmd status" }
        try { Set-Clipboard -Value $url } catch { }
        Write-Host ""
        Write-Host "  The app is online at: $url" -ForegroundColor Cyan
        Write-Host "  (copied to the clipboard; it changes every time the tunnel restarts)"
        Write-Host "  Keep this computer on and awake. Stop with: tunnel.cmd stop"
    }
    "stop" {
        Say "Stopping (your data is kept)"
        Invoke-Compose @("down")
    }
    "status" {
        Invoke-Compose @("ps")
        $url = Get-TunnelUrl
        if ($url) { Write-Host "`nPublic address: $url" -ForegroundColor Cyan }
    }
    "admin" {
        if (-not $Email) { throw "Usage: tunnel.cmd admin you@example.com" }
        Invoke-Compose @("exec", "-T", "api", "python", "-m", "app.scripts.create_admin", $Email)
    }
}
