@echo off
rem Double-click: Stop the online app (data is kept).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\infra\deploy\tunnel.ps1" stop
pause
