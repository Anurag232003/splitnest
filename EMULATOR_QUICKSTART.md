# 🚀 Firebase Emulator - Quick Start Card

Print this and keep it handy!

---

## ⚡ 5-Minute Setup

### 1. Install Node.js
```
https://nodejs.org/ → Download LTS → Install
```

### 2. Install Firebase Tools
```bash
npm install -g firebase-tools
```

### 3. Go to Project Folder
```bash
cd "d:\flutter learn\rome expenses"
```

### 4. Install Dependencies
```bash
npm install
```

### 5. Start Emulator
**Windows:**
```bash
start-emulator.bat
```

**Mac/Linux:**
```bash
chmod +x start-emulator.sh
./start-emulator.sh
```

### 6. Open App
```
Drag index.html into browser window
```

### 7. Create Test Room
1. Enter email: `test@example.com`
2. Your name: `John`
3. Room name: `Test Room`
4. Add roommates: `Alice`, `Bob`
5. Click "Start"

### 8. Add Test Expense
1. Click "+ Add New Expense"
2. Title: `Groceries`
3. Amount: `2500`
4. Category: `Food`
5. Paid By: Your name
6. Click "Add Expense"

### 9. Test Real-Time Sync
1. Open app in another browser tab
2. Add expense in tab 1
3. Watch it appear instantly in tab 2! ✨

---

## 📍 Important URLs

| Service | URL |
|---------|-----|
| Your App | `file:///path/to/index.html` |
| Emulator UI | `http://localhost:4000` |
| Firestore | `http://localhost:8080` |
| Auth | `http://localhost:9099` |

---

## 🔑 Test Credentials

**Email**: `test@example.com`
**Password**: `password123`

Or create your own in the app!

---

## 💡 Quick Commands

| Command | What it does |
|---------|-------------|
| `firebase emulators:start` | Start emulator |
| `firebase emulators:start --clear` | Start with fresh data |
| `firebase emulators:export ./backup` | Save data |
| `firebase emulators:start --import=./backup` | Load data |

---

## 🎮 Emulator UI Tips

Visit: http://localhost:4000

- **Firestore** tab: View all database data
- **Auth** tab: View/create test users
- **Logs** tab: See function logs
- **Trash** icon: Delete all data

---

## ✅ How to Know It's Working

✅ Emulator terminal shows "emulators started"
✅ App loads in browser
✅ Can create room without error
✅ Can add expenses
✅ Multi-tab sync works instantly
✅ Emulator UI shows data

---

## ⚠️ If Stuck

| Problem | Solution |
|---------|----------|
| "Port 8080 in use" | Close other Firebase/Firestore tools |
| "firebase not found" | Run: `npm install -g firebase-tools` |
| "npm not found" | Download Node.js: https://nodejs.org/ |
| "Sync not working" | Press F12, check console for errors |

---

## 🚀 Next Steps

1. ✅ Follow 5-minute setup above
2. ✅ Test the app locally
3. ✅ Play with real-time sync
4. ✅ Try offline mode (F12 → Network → Offline)
5. ✅ When ready, deploy to real Firebase!

---

## 📚 Full Guide

See: `EMULATOR_GUIDE.md` for detailed documentation

---

**Happy testing!** 🎉
