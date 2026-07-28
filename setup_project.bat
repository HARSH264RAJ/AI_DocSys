@echo off
echo ========================================================
echo BCCL AI Document Intelligence - Setup Script
echo ========================================================
echo.
echo 1. Creating Python Virtual Environment (venv)...
python -m venv venv
if %errorlevel% neq 0 (
    echo [ERROR] Failed to create virtual environment. Make sure Python is installed and in your PATH.
    pause
    exit /b %errorlevel%
)

echo.
echo 2. Installing Backend Python Dependencies...
call venv\Scripts\activate
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install backend dependencies.
    pause
    exit /b %errorlevel%
)

echo.
echo 3. Configuring Local Offline Environment (.env)...
copy .env.example .env >nul
powershell -Command "(gc .env) -replace 'AI_PROVIDER=openai', 'AI_PROVIDER=ollama' -replace 'OLLAMA_MODEL_NAME=llama3', 'OLLAMA_MODEL_NAME=qwen2.5-coder:1.5b' | Out-File -encoding ASCII .env"

echo.
echo 4. Installing Frontend Web App Dependencies...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install frontend dependencies. Make sure Node.js is installed.
    pause
    exit /b %errorlevel%
)
cd ..

echo.
echo ========================================================
echo Setup Completed Successfully!
echo ========================================================
echo.
echo Next Steps:
echo 1. Download the AI model if you haven't already:
echo    Run in command prompt: ollama run qwen2.5-coder:1.5b
echo 2. Start the project by double-clicking 'start_project.bat'
echo.
pause
