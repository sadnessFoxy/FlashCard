@echo off
rem Double-click: Make an account of the development app an admin (asks for the email).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\infra\windows\dev.ps1" admin
pause
