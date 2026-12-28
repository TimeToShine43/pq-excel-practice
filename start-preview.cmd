@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel% equ 0 (
    py -3 preview.py
    exit /b
)
where python >nul 2>nul
if %errorlevel% equ 0 (
    python preview.py
    exit /b
)
echo Python 3 is required for the local server.
echo Opening a visual preview only. SQL workers may not run without HTTP.
start "" "%~dp0index.html"
pause
