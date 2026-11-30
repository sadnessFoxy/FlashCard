@echo off
rem Double-click: Publish the app online through the Cloudflare tunnel.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\infra\deploy\tunnel.ps1" start
pause
