@echo off
REM Firebase Emulator Startup Script for Windows
REM This starts all local emulators for development

echo.
echo ========================================
echo   Firebase Emulator - SplitNest
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed
    echo Please download from: https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js found

REM Check if Firebase CLI is installed
where firebase >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [INFO] Installing Firebase CLI...
    call npm install -g firebase-tools
)

echo [OK] Firebase CLI found

REM Install dependencies if needed
if not exist "node_modules" (
    echo.
    echo [INFO] Installing npm dependencies...
    call npm install
)

echo.
echo ========================================
echo   Starting Emulators...
echo ========================================
echo.
echo Firebase Emulator Suite will start with:
echo   - Firestore Emulator: http://localhost:8080
echo   - Auth Emulator: http://localhost:9099
echo   - Functions Emulator: http://localhost:5001
echo   - Emulator UI: http://localhost:4000
echo.
echo You can now:
echo   1. Open your app in browser
echo   2. Create a test room
echo   3. Add expenses
echo   4. Test real-time sync
echo.
echo Press any key when ready...
pause

REM Start emulators
firebase emulators:start

pause
