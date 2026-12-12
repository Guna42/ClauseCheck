@echo off
setlocal
REM Start all three legal tech projects (backends + frontends) + Landing Page
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
set "VENV_PY=%ROOT%\.venv\Scripts\python.exe"
set "VENV_SCRIPTS=%ROOT%\.venv\Scripts"

echo Cleaning up any existing processes on project ports...
powershell -NoProfile -Command "$ports = @(8080, 8101, 5173, 5174, 5000, 3000, 8100, 5175); foreach ($p in $ports) { Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue } }"

echo Starting all projects in separate PowerShell windows...

REM === Landing Page (Home) ===
start "Landing Page" powershell -NoExit -Command "Set-Location '%ROOT%\landing'; & '%VENV_PY%' -m http.server 8080"

REM === Law Simulation (Courtroom) ===
start "LawDe Backend" powershell -NoExit -Command "Set-Location '%ROOT%\law de\backend'; & '%VENV_PY%' -m app.main"
start "LawDe Frontend" powershell -NoExit -Command "Set-Location '%ROOT%\law de\frontend'; npm run dev"

REM === Case File Library (dummy) ===
start "Dummy Backend" powershell -NoExit -Command "$env:PATH = '%VENV_SCRIPTS%;' + $env:PATH; Set-Location '%ROOT%\dummy\server'; npm start"
start "Dummy Frontend" powershell -NoExit -Command "Set-Location '%ROOT%\dummy\client'; npm run dev"

REM === AI Contract Analysis System ===
start "Contract Backend" powershell -NoExit -Command "Set-Location '%ROOT%\ai-contract-analysis-system'; & '%VENV_PY%' -m uvicorn backend_main:app --reload --host 127.0.0.1 --port 8100"
start "Contract Frontend" powershell -NoExit -Command "Set-Location '%ROOT%\ai-contract-analysis-system\frontend'; npm run dev"

echo.
echo All start commands issued.
echo.
echo URLs:
echo   Home (Landing): http://localhost:8080
echo   Courtroom Simulation: http://localhost:5173
echo   Case File Library: http://localhost:3000
echo   AI Contract Analysis: http://localhost:5175
echo.
echo Use Ctrl+C in each window to stop individual servers.
