@echo off
rem Double-click: save a Resend key so the online app can send emails.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\infra\deploy\tunnel.ps1" resend
pause
