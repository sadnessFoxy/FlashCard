# Run the app on this computer for development (same as "make dev").
# Usage (or double-click the files in the run\ folder):
#   dev.ps1 start            services + migrations, then API, worker and web in 3 windows
#   dev.ps1 stop             close those windows and stop the services (data is kept)
#   dev.ps1 admin you@x.com  make a registered account an admin
#   dev.ps1 test             run backend and frontend tests
param(
    [ValidateSet("start", "stop", "admin", "test")]
    [string]$Action = "start",
    [string]$Email = ""
)
# Native tools write progress to stderr; failures are detected from exit codes.
$ErrorActionPreference = "Continue"

. (Join-Path $PSScriptRoot "common.ps1")

$RepoDir = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$BackendDir = Join-Path $RepoDir "backend"
$FrontendDir = Join-Path $RepoDir "frontend"
$Python = Join-Path $BackendDir ".venv\Scripts\python.exe"
$ComposeFile = Join-Path $RepoDir "infra\docker\docker-compose.yml"
$PidFile = Join-Path $PSScriptRoot ".dev-pids"

function Invoke-Checked([string]$Dir, [scriptblock]$Command, [string]$What) {
    Push-Location $Dir
    try {
        & $Command
        if ($LASTEXITCODE -ne 0) { throw "$What failed" }
    } finally { Pop-Location }
}

function Install-IfMissing {
    if (-not (Test-Path (Join-Path $BackendDir ".env"))) {
        Copy-Item (Join-Path $RepoDir ".env.example") (Join-Path $BackendDir ".env")
        Write-Host "Created backend\.env from .env.example. Put your GEMINI_API_KEY in it." -ForegroundColor Yellow
    }
    if (-not (Test-Path $Python)) {
        Say "First run: installing the backend (a few minutes)"
        Invoke-Checked $BackendDir { python -m venv .venv } "Creating .venv"
        Invoke-Checked $BackendDir { & $Python -m pip install -e ".[dev]" } "pip install"
    }
    if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
        Say "First run: installing the frontend (a few minutes)"
        Invoke-Checked $FrontendDir { npm install } "npm install"
    }
}

function Start-Services {
    Start-DockerIfNeeded
    Say "Starting database, Redis, file storage and the test mailbox"
    Invoke-Checked $RepoDir { docker compose -f $ComposeFile up -d } "docker compose up"
}

function Update-Database {
    Say "Updating the database structure"
    # Postgres may need a few seconds after the container starts.
    for ($i = 0; $i -lt 10; $i++) {
        Push-Location $BackendDir
        try { & $Python -m alembic upgrade head } finally { Pop-Location }
        if ($LASTEXITCODE -eq 0) { return }
        Start-Sleep -Seconds 3
    }
    throw "Database update failed (see the messages above)."
}

# Open a new PowerShell window running $Command in $Dir; returns its process id.
function Start-DevWindow([string]$Title, [string]$Dir, [string]$Command) {
    $quotedDir = $Dir.Replace("'", "''")
    $script = "`$host.UI.RawUI.WindowTitle = 'FlashCard - $Title'; Set-Location -LiteralPath '$quotedDir'; $Command"
    $encoded = [Convert]::ToBase64String([System.Text.Encoding]::Unicode.GetBytes($script))
    $process = Start-Process powershell -ArgumentList "-NoExit -NoProfile -ExecutionPolicy Bypass -EncodedCommand $encoded" -PassThru
    return $process.Id
}

function Stop-DevWindows {
    if (-not (Test-Path $PidFile)) { return }
    foreach ($id in Get-Content $PidFile) {
        if ($id) { taskkill /T /F /PID $id *> $null }
    }
    Remove-Item $PidFile -Force
}

function Wait-Api {
    for ($i = 0; $i -lt 40; $i++) {
        try {
            $r = Invoke-WebRequest "http://localhost:8000/health" -UseBasicParsing -TimeoutSec 3
            if ($r.StatusCode -eq 200) { return $true }
        } catch { }
        Start-Sleep -Seconds 2
    }
    return $false
}

switch ($Action) {
    "start" {
        Install-IfMissing
        Start-Services
        Update-Database
        Stop-DevWindows
        Say "Opening 3 windows: API, worker, web"
        $ids = @(
            (Start-DevWindow "API" $BackendDir ".\.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000"),
            (Start-DevWindow "Worker" $BackendDir ".\.venv\Scripts\python -m arq app.workers.queue.WorkerSettings"),
            (Start-DevWindow "Web" $FrontendDir "npx expo start --web")
        )
        Set-Content -Path $PidFile -Value $ids
        if (Wait-Api) { Write-Host "API is ready." } else { Write-Host "API is slow to start; check the API window." -ForegroundColor Yellow }
        Write-Host ""
        Write-Host "  App:          http://localhost:8081  (opens in the browser by itself)" -ForegroundColor Cyan
        Write-Host "  Test mailbox: http://localhost:8025  (verification and reset codes)" -ForegroundColor Cyan
        Write-Host "  API docs:     http://localhost:8000/docs" -ForegroundColor Cyan
        Write-Host "  Keep the 3 windows open. To stop: 'Dev - Tat' in the run folder."
    }
    "stop" {
        Say "Closing the API, worker and web windows"
        Stop-DevWindows
        Say "Stopping the services (your data is kept)"
        Invoke-Checked $RepoDir { docker compose -f $ComposeFile down } "docker compose down"
    }
    "admin" {
        $Email = Read-Email $Email
        Start-Services
        Invoke-Checked $BackendDir { & $Python -m app.scripts.create_admin $Email } "create_admin"
    }
    "test" {
        Start-Services
        Say "Backend tests"
        Push-Location $BackendDir
        try { & $Python -m pytest -q } finally { Pop-Location }
        $backend = $LASTEXITCODE
        Say "Frontend tests"
        Push-Location $FrontendDir
        try { npx jest --watchAll=false --runInBand } finally { Pop-Location }
        $frontend = $LASTEXITCODE
        Write-Host ""
        if ($backend -eq 0 -and $frontend -eq 0) {
            Write-Host "  All tests passed." -ForegroundColor Cyan
        } else {
            Write-Host "  Some tests failed (backend exit $backend, frontend exit $frontend)." -ForegroundColor Red
        }
    }
}
