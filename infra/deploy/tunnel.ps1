# Publish the app from this Windows computer through a Cloudflare quick tunnel.
# Guide: docs/DEPLOY_TUNNEL.md. Usage (the run\ folder has double-click files):
#   tunnel.ps1 start            build if needed, start, print the public address
#   tunnel.ps1 stop             stop everything (data is kept)
#   tunnel.ps1 status           what is running and the current address
#   tunnel.ps1 admin you@x.com  make a registered account an admin
#   tunnel.ps1 resend           save a Resend key for emails and apply it
#   tunnel.ps1 gmail            send emails from a Gmail account (app password)
param(
    [ValidateSet("start", "stop", "status", "admin", "resend", "gmail")]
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

. (Join-Path $DeployDir "..\windows\common.ps1")

function Invoke-Compose([string[]]$Arguments) {
    Push-Location $DeployDir
    try {
        & docker @Compose @Arguments
        if ($LASTEXITCODE -ne 0) { throw "docker compose $($Arguments -join ' ') failed" }
    } finally { Pop-Location }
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

# Resend keys look like re_xxx; anything else (a stray character) is treated as "skip".
function Read-ResendKey {
    $secure = Read-Host "Resend API key for emails (hidden, Enter to skip)" -AsSecureString
    $key = ([System.Net.NetworkCredential]::new("", $secure).Password).Trim().Trim('"', "'")
    if ($key -and $key -notmatch '^re_[A-Za-z0-9_]+$') {
        Write-Host "That does not look like a Resend key (re_...); skipped." -ForegroundColor Yellow
        return ""
    }
    return $key
}

function Set-EnvValue([string]$Path, [string]$Name, [string]$Value) {
    $lines = Get-Content $Path | ForEach-Object { if ($_ -match "^\s*$Name\s*=") { "$Name=$Value" } else { $_ } }
    Write-Utf8NoBom $Path (($lines -join "`n") + "`n")
}

# Only the API and worker restart, so the public address stays the same.
function Restart-Backend {
    if (-not (Test-Docker)) { return }
    Say "Restarting the API and worker with the new email settings"
    Invoke-Compose @("up", "-d", "api", "worker")
}

# Send one test email to the sender itself from the API container (same path the app uses).
# The script goes through stdin so the password never appears on a command line.
# Inputs are already validated (Gmail address, 16 letters), so embedding them is safe.
function Send-GmailTest([string]$Address, [string]$Password) {
    Say "Checking the Gmail login (sending a test email to $Address)"
    $script = @"
import smtplib
from email.message import EmailMessage
msg = EmailMessage()
msg["From"] = msg["To"] = "$Address"
msg["Subject"] = "FlashCard: email works"
msg.set_content("The FlashCard app can now send emails from this address.")
try:
    with smtplib.SMTP("smtp.gmail.com", 587, timeout=30) as s:
        s.starttls()
        s.login("$Address", "$Password")
        s.send_message(msg)
    print("GMAIL_OK")
except Exception as e:
    print("GMAIL_FAILED", type(e).__name__)
"@
    Push-Location $DeployDir
    try { $result = ($script | & docker @Compose exec -T api python - 2>&1) -join " " } finally { Pop-Location }
    if ($result -notmatch "GMAIL_OK") {
        if ($result -notmatch "GMAIL_FAILED") { throw "The app is not running. Start it first (run\1. Bat app)." }
        throw "Gmail refused. Check the address and the app password (2-Step Verification must be on)."
    }
    Write-Host "Test email sent. Gmail login works."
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
    $resend = Read-ResendKey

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

# True once public DNS knows the address. Opening it earlier makes the home router
# remember "does not exist" for several minutes.
function Test-PublicDns([string]$Url) {
    try {
        $records = Resolve-DnsName ([uri]$Url).Host -Server 1.1.1.1 -Type A -DnsOnly -ErrorAction Stop
        return [bool]($records | Where-Object IPAddress)
    } catch { return $false }
}

function Wait-TunnelUrl {
    for ($i = 0; $i -lt 40; $i++) {
        $url = Get-TunnelUrl
        if ($url) { break }
        Start-Sleep -Seconds 3
    }
    if (-not $url) { return $null }
    for ($i = 0; $i -lt 30; $i++) {
        if (Test-PublicDns $url) {
            Start-Sleep -Seconds 5
            return $url
        }
        Start-Sleep -Seconds 3
    }
    return $url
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
        if (-not $url) { throw "No address yet. Double-click run\2. Xem link.cmd" }
        try { Set-Clipboard -Value $url } catch { }
        Write-Host ""
        Write-Host "  The app is online at: $url" -ForegroundColor Cyan
        Write-Host "  (copied to the clipboard; it changes every time the tunnel restarts)"
        Write-Host "  Keep this computer on and awake. Stop with: run\5. Tat app.cmd"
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
    "resend" {
        if (-not (Test-Path $EnvFile)) { throw "Start the app once first (run\1. Bat app)." }
        $key = Read-ResendKey
        if (-not $key) { throw "No key saved." }
        Set-EnvValue $EnvFile "SMTP_PASSWORD" $key
        Write-Host "Key saved to infra\deploy\.env."
        Restart-Backend
        Write-Host "`n  Done. Emails go out through Resend now (only to your own Resend email until you add a domain)." -ForegroundColor Cyan
    }
    "gmail" {
        if (-not (Test-Path $EnvFile)) { throw "Start the app once first (run\1. Bat app)." }
        $address = (Read-Host "Gmail address that sends the emails").Trim()
        if ($address -notmatch '^[^@\s]+@(gmail|googlemail)\.com$') { throw "Not a Gmail address." }
        $secure = Read-Host "App password, 16 letters (hidden)" -AsSecureString
        $password = ([System.Net.NetworkCredential]::new("", $secure).Password) -replace '\s', ''
        if ($password -notmatch '^[a-zA-Z]{16}$') { throw "An app password has 16 letters (spaces are fine)." }
        Send-GmailTest $address $password
        $values = [ordered]@{
            SMTP_HOST = "smtp.gmail.com"; SMTP_PORT = "587"; SMTP_USE_TLS = "true"
            SMTP_USERNAME = $address; SMTP_PASSWORD = $password; SMTP_FROM_EMAIL = $address
        }
        foreach ($name in $values.Keys) { Set-EnvValue $EnvFile $name $values[$name] }
        Write-Host "Saved to infra\deploy\.env."
        Restart-Backend
        Write-Host "`n  Done. The app now sends emails from $address to anyone." -ForegroundColor Cyan
    }
    "admin" {
        $Email = Read-Email $Email
        Invoke-Compose @("exec", "-T", "api", "python", "-m", "app.scripts.create_admin", $Email)
    }
}
