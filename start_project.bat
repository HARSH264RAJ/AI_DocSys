@echo off
echo ========================================================
echo BCCL AI Document Intelligence - Startup Script
echo ========================================================
echo.
echo 1. Starting Backend API Server...
start cmd /k "cd /d %~dp0 && call venv\Scripts\activate && uvicorn backend.app:app --host 127.0.0.1 --port 8000"

echo 2. Starting Frontend Web App...
start cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Waiting for servers to initialize...
timeout /t 5 >nul

echo 3. Opening Application in Browser...
start http://localhost:5173

echo.
echo Startup complete! You can close this window. 
echo (Note: Keep the other two terminal windows open while you are testing the application).
pause
