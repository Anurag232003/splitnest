# 🔥 Firebase Emulator Setup Guide

Complete guide to running SplitNest with local Firebase Emulator (no internet required!)

---

## ✨ What You Get With Emulator

✅ **Real-Time Sync** - Works perfectly locally
✅ **Data Persistence** - Saved in your computer
✅ **Multi-Device Testing** - Multiple browser tabs
✅ **Offline Support** - Test offline features
✅ **No Internet Needed** - Pure local development
✅ **Free Forever** - No Firebase account needed
✅ **Emulator UI** - Visual admin panel
✅ **Easy Reset** - Clear data anytime

---

## 🚀 Quick Start (5 Minutes)

### Step 1: Install Node.js (if not already done)

**Download from**: https://nodejs.org/ (LTS version)

Verify installation:
```bash
node --version
npm --version
```

### Step 2: Install Firebase Tools

**Windows (PowerShell):**
```bash
npm install -g firebase-tools
```

**Mac/Linux:**
```bash
npm install -g firebase-tools
```

Verify:
```bash
firebase --version
```

### Step 3: Install Emulator Dependencies

Go to your project folder and run:

**Windows (PowerShell):**
```bash
cd "d:\flutter learn\rome expenses"
npm install
```

**Mac/Linux:**
```bash
cd "path/to/rome expenses"
npm install
```

### Step 4: Start the Emulator

**Windows:**
1. Double-click: `start-emulator.bat`
2. Or in PowerShell:
   ```bash
   firebase emulators:start
   ```

**Mac/Linux:**
1. Make script executable:
   ```bash
   chmod +x start-emulator.sh
   ```
2. Run script:
   ```bash
   ./start-emulator.sh
   ```
3. Or directly:
   ```bash
   firebase emulators:start
   ```

### Step 5: Open Your App

1. Open browser
2. Go to: `file:///d:/flutter%20learn/rome%20expenses/index.html`
3. Or drag `index.html` into browser window

### Step 6: Test It

1. Create room
2. Add expenses
3. Open another browser tab with same URL
4. Watch real-time sync! ✨

---

## 📍 Emulator Endpoints

After starting, you'll have:

| Service | URL | Purpose |
|---------|-----|---------|
| **Firestore** | http://localhost:8080 | Database |
| **Auth** | http://localhost:9099 | Authentication |
| **Functions** | http://localhost:5001 | Cloud Functions |
| **Emulator UI** | http://localhost:4000 | Visual Admin Panel |
| **Your App** | file:///path/to/index.html | The SplitNest app |

---

## 🎮 Emulator UI (Admin Dashboard)

Visit: **http://localhost:4000**

You can:
- ✅ View all Firestore data
- ✅ View Auth users
- ✅ Create test users
- ✅ Delete data
- ✅ View function logs
- ✅ Monitor activity

---

## 📝 How to Use

### Create a Test User

1. Open http://localhost:4000 (Emulator UI)
2. Go to **Authentication**
3. Click **Add User**
4. Enter:
   - Email: `test@example.com`
   - Password: `password123`
5. Click **Add User**

OR just use the app form to create users directly.

### Test Real-Time Sync

1. **Tab 1**: Open app, create room, add expense
2. **Tab 2**: Open same app in another tab
3. **Watch**: Expense appears instantly in Tab 2! ✨

### View Firestore Data

1. Open http://localhost:4000
2. Click **Firestore**
3. Browse collections:
   - users
   - rooms
   - expenses
   - settlements
   - archives

### Create Test Data Quickly

```javascript
// Open console in your app (F12)
// Add test data:
await dbService.createRoom("Test Room", 
  [{id: "user1", name: "Alice"}, {id: "user2", name: "Bob"}], 
  "user1"
);
```

---

## 🔄 Data Persistence Options

### Option 1: Data Cleared on Exit (Default)
```bash
firebase emulators:start
```
- Data is cleared when you stop emulator
- Good for testing fresh start

### Option 2: Data Persistent Between Runs
```bash
firebase emulators:start --import=./emulator-backup --export-on-exit=./emulator-backup
```
- Data is saved and loaded
- Good for continuous development

Or use shortcut:
```bash
npm run emulator:clean  # First time only
```

### Option 3: Clear All Data
```bash
firebase emulators:start --clear
```
- Force fresh start
- Useful if data is corrupted

---

## 🐛 Troubleshooting

### Issue: "Port 8080 already in use"
**Solution**:
```bash
# Stop the old emulator or use different ports:
firebase emulators:start --firestore-port=9080
```

### Issue: "firebase command not found"
**Solution**:
```bash
npm install -g firebase-tools
```

### Issue: "node_modules not found"
**Solution**:
```bash
npm install
```

### Issue: Real-time sync not working
**Solution**:
1. Check Emulator UI is running (localhost:4000)
2. Verify app is using emulator config
3. Check browser console for errors (F12)
4. Verify projectId is "emulator" in firebase.json

### Issue: Can't connect to emulator
**Solution**:
1. Make sure emulator is running
2. Check ports are not blocked
3. Try: `firebase emulators:start --inspect-functions`

---

## 📊 Test Scenarios

### Scenario 1: Single User
1. Create room with 1 roommate
2. Add expenses
3. View settlements
4. Check archive works

### Scenario 2: Multi-User Real-Time
1. **Browser Tab 1**: Create room, add expense
2. **Browser Tab 2**: See it appear instantly
3. Tab 2: Add different expense
4. Tab 1: See it appear instantly

### Scenario 3: Offline Testing
1. Create room
2. Add expense
3. Disable internet (airplane mode)
4. Add more expenses
5. Re-enable internet
6. Verify auto-sync

### Scenario 4: Archive Testing
1. Add several expenses
2. Go to History tab
3. Click "Manual Archive"
4. Verify archived in Emulator UI
5. Verify new month is clean

---

## 💾 Backup & Restore Data

### Save Emulator Data
```bash
firebase emulators:export ./my-backup
```

### Load Saved Data
```bash
firebase emulators:start --import=./my-backup
```

### Export to File
```bash
# Firestore data (JSON)
# Downloaded from Emulator UI → Firestore → Export
```

---

## 🔗 Project Structure

```
rome expenses/
├── index.html                      # App UI
├── app.js                          # App logic
├── firebase-config.js              # Config (auto-detects emulator)
├── firebase-emulator-config.js     # Alternative emulator config
├── firebase.json                   # Emulator configuration
├── .firebaserc                     # Firebase project ref
├── package.json                    # Dependencies
├── start-emulator.bat              # Windows startup
├── start-emulator.sh               # Mac/Linux startup
├── firestore-security-rules.txt    # Security rules
└── [other files...]
```

---

## 📚 Advanced Usage

### Run Specific Emulator Only

```bash
# Only Firestore
firebase emulators:start --only firestore

# Only Auth
firebase emulators:start --only auth

# Only Functions
firebase emulators:start --only functions
```

### Debug Functions

```bash
firebase emulators:start --inspect-functions
```

Then use Chrome DevTools to debug.

### Enable Logging

```bash
firebase emulators:start --debug
```

Shows detailed logs of all operations.

---

## 🚀 Next Steps

### When You're Ready for Production

1. Create real Firebase account (free tier)
2. Get your actual Firebase config
3. Replace `YOUR_*` in firebase-config.js
4. Deploy Cloud Functions: `firebase deploy`
5. Deploy to Firebase Hosting: `firebase deploy`

### For Now

Just use the emulator and enjoy developing! 🎉

---

## ⚠️ Important Notes

⚠️ **Emulator is LOCAL ONLY** - Not accessible from other computers
⚠️ **No Security Rules** - Emulator uses test mode (all access allowed)
⚠️ **No Real Functions** - Cloud Functions run locally but can't call external APIs
⚠️ **No Network** - Can't access external services (must work offline)

---

## ✅ Quick Checklist

- [ ] Node.js installed
- [ ] Firebase Tools installed (`npm install -g firebase-tools`)
- [ ] Dependencies installed (`npm install`)
- [ ] Emulator started (`firebase emulators:start`)
- [ ] App opens in browser
- [ ] Can create room
- [ ] Can add expenses
- [ ] Real-time sync works
- [ ] Emulator UI accessible (localhost:4000)

---

## 💡 Pro Tips

1. **Keep Terminal Open**: Emulator runs in terminal, don't close it
2. **Multiple Tabs**: Test real-time sync with 2+ browser tabs
3. **Dev Console**: Press F12 in app for debugging
4. **Emulator UI**: Monitor data in real-time at localhost:4000
5. **Fast Testing**: Reset data anytime for fresh start

---

## 🎉 You're Ready!

You now have a complete local development environment with:

✅ Real-time sync
✅ Data persistence
✅ Offline support
✅ Admin UI
✅ No internet needed
✅ Free forever

**Start the emulator and enjoy!** 🚀

---

**Questions? Check the troubleshooting section above!**
