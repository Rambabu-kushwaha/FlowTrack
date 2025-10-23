@echo off
echo ============================================
echo    FlowTrack - Starting All Servers
echo ============================================
echo.

echo Starting Backend Server on http://localhost:8000...
start "FlowTrack Backend" cmd /k "cd backend && venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000"

timeout /t 5 /nobreak >nul

echo Starting Frontend Server on http://localhost:9000...
start "FlowTrack Frontend" cmd /k "cd frontend && npm run dev"

timeout /t 5 /nobreak >nul

echo.
echo ============================================
echo    All Servers Started!
echo ============================================
echo    Backend:  http://localhost:8000
echo    Frontend: http://localhost:9000 or 9001
echo    API Docs: http://localhost:8000/docs
echo ============================================
echo.
echo Press any key to exit this window (servers will keep running)
pause >nul
