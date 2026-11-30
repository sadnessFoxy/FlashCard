@echo off
rem Double-click: Make an account of the online app an admin (asks for the email).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\infra\deploy\tunnel.ps1" admin
pause
