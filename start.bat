@echo off
echo ============================================================
echo  AI Food Label Compliance Verification Platform
echo  Starting Backend + Frontend
echo ============================================================
echo.

:: Backend
echo [1/2] Starting Flask backend on port 5000...
start "Flask Backend (FSSAI Verifier)" cmd /k "cd /d d:\multi\food-label-compliance\backend && .\venv\Scripts\python.exe app.py"

:: Wait a moment for backend to start
timeout /t 3 /nobreak >nul

:: Frontend
echo [2/2] Starting React frontend on port 3000...
start "React Frontend" cmd /k "cd /d d:\multi\food-label-compliance\frontend && npm run dev"

echo.
echo Both servers are starting in separate windows.
echo  Backend:  http://localhost:5000
echo  Frontend: http://localhost:3000
echo.
pause
