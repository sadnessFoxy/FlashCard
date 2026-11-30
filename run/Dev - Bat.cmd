@echo off
rem Double-click: Start the development setup: services, API, worker and web.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\infra\windows\dev.ps1" start
pause
