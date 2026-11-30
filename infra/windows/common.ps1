# Helpers shared by the Windows scripts (tunnel.ps1, dev.ps1). Dot-source this file.

function Say([string]$Text) { Write-Host "`n==> $Text" -ForegroundColor Green }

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

# Ask for an email when none was passed on the command line.
function Read-Email([string]$Email) {
    if (-not $Email) { $Email = (Read-Host "Email of the registered account").Trim() }
    if (-not $Email) { throw "No email given." }
    return $Email
}
