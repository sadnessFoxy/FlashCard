@echo off
rem Double-click: Show what is running and the current public address.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\infra\deploy\tunnel.ps1" status
pause
