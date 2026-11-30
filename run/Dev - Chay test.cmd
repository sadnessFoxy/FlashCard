@echo off
rem Double-click: Run backend and frontend tests.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\infra\windows\dev.ps1" test
pause
