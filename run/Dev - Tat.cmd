@echo off
rem Double-click: Stop the development setup (data is kept).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\infra\windows\dev.ps1" stop
pause
