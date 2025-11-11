#!/bin/bash
# Setup script for Firebase Cloud Functions
# Run this from the project root directory

echo "🚀 Setting up Firebase Cloud Functions..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js found: $(node -v)"

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "📦 Installing Firebase CLI..."
    npm install -g firebase-tools
fi

echo "✅ Firebase CLI found: $(firebase --version)"

# Create functions directory if it doesn't exist
if [ ! -d "functions" ]; then
    echo "📁 Creating functions directory..."
    mkdir -p functions
fi

# Copy the functions index.js to the functions folder
if [ ! -f "functions/index.js" ]; then
    echo "📄 Copying functions code..."
    cp functions-index.js functions/index.js
else
    echo "⚠️  functions/index.js already exists. Skipping copy."
fi

# Initialize functions directory if needed
if [ ! -f "functions/package.json" ]; then
    echo "📝 Initializing functions..."
    cd functions
    npm init -y
    npm install firebase-admin firebase-functions --save
    npm install eslint --save-dev
    cd ..
fi

# Install dependencies
echo "📦 Installing dependencies..."
cd functions
npm install
cd ..

# Login to Firebase
echo "🔐 Logging in to Firebase..."
firebase login

# Initialize Firebase project (if not already done)
if [ ! -f ".firebaserc" ]; then
    echo "⚙️  Initializing Firebase project..."
    firebase init --project=YOUR_PROJECT_ID
fi

# Display next steps
echo ""
echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Update firebase-config.js with your Firebase config"
echo "2. Run: firebase deploy --only functions"
echo ""
echo "🎉 Your Cloud Functions will be deployed!"
