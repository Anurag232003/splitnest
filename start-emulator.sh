#!/bin/bash
# Firebase Emulator Startup Script for Mac/Linux

echo ""
echo "========================================"
echo "  Firebase Emulator - SplitNest"
echo "========================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js is not installed"
    echo "Please download from: https://nodejs.org/"
    exit 1
fi

echo "[OK] Node.js found: $(node -v)"

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo ""
    echo "[INFO] Installing Firebase CLI..."
    npm install -g firebase-tools
fi

echo "[OK] Firebase CLI found: $(firebase --version)"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo ""
    echo "[INFO] Installing npm dependencies..."
    npm install
fi

echo ""
echo "========================================"
echo "  Starting Emulators..."
echo "========================================"
echo ""
echo "Firebase Emulator Suite will start with:"
echo "  - Firestore Emulator: http://localhost:8080"
echo "  - Auth Emulator: http://localhost:9099"
echo "  - Functions Emulator: http://localhost:5001"
echo "  - Emulator UI: http://localhost:4000"
echo ""
echo "You can now:"
echo "  1. Open your app in browser (file://path/to/index.html)"
echo "  2. Create a test room"
echo "  3. Add expenses"
echo "  4. Test real-time sync"
echo ""

# Start emulators
firebase emulators:start
