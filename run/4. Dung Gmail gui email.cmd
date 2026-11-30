@echo off
rem Double-click: send the online app's emails from a Gmail account.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\infra\deploy\tunnel.ps1" gmail
pause
