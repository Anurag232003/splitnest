@echo off
REM Setup script for Firebase Cloud Functions on Windows
REM Run as Administrator

echo.
echo ========================================
echo   SplitNest - Firebase Setup
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed.
    echo Please install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js found: 
node --version

REM Check if Firebase CLI is installed
where firebase >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [INFO] Installing Firebase CLI...
    call npm install -g firebase-tools
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to install Firebase CLI
        pause
        exit /b 1
    )
)

echo [OK] Firebase CLI found:
firebase --version

REM Create functions directory if it doesn't exist
if not exist "functions" (
    echo.
    echo [INFO] Creating functions directory...
    mkdir functions
)

REM Copy functions-index.js to functions/index.js if it doesn't exist
if not exist "functions\index.js" (
    echo [INFO] Copying Cloud Functions code...
    copy /Y functions-index.js functions\index.js >nul
) else (
    echo [WARN] functions\index.js already exists. Skipping copy.
)

REM Initialize functions if needed
if not exist "functions\package.json" (
    echo.
    echo [INFO] Initializing functions directory...
    cd functions
    call npm init -y
    call npm install firebase-admin firebase-functions --save
    call npm install eslint --save-dev
    cd ..
)

REM Install dependencies
echo.
echo [INFO] Installing dependencies...
cd functions
call npm install
cd ..

echo.
echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo [NEXT STEPS]
echo.
echo 1. Update firebase-config.js with your Firebase project credentials:
echo    - apiKey
echo    - authDomain
echo    - projectId
echo    - storageBucket
echo    - messagingSenderId
echo    - appId
echo.
echo 2. Login to Firebase:
echo    firebase login
echo.
echo 3. Set your project (if not already done):
echo    firebase init
echo.
echo 4. Deploy Cloud Functions:
echo    firebase deploy --only functions
echo.
echo 5. Open index.html in your browser
echo.
echo ========================================
echo.
pause
