# 🎯 SplitNest - Quick Reference Card

One-page cheat sheet for developers and users.

---

## 🚀 SETUP (30 Minutes)

### Step 1: Firebase Project
```
Firebase Console → Create Project → Enable Firestore + Auth
```

### Step 2: Get Config
```
Settings → Project Settings → Firebase SDK → Copy Config
```

### Step 3: Update firebase-config.js
```javascript
const firebaseConfig = {
    apiKey: "YOUR_KEY",
    projectId: "YOUR_PROJECT_ID",
    // ... rest of config
};
```

### Step 4: Deploy Functions
```bash
firebase deploy --only functions
```

### Step 5: Copy Security Rules
```
Firestore Rules → Paste content from firestore-security-rules.txt → Publish
```

### Step 6: Open index.html
```
Browser → index.html → Create room → Start tracking!
```

---

## 📝 FILE QUICK REFERENCE

| File | Purpose |
|------|---------|
| `index.html` | UI/Layout |
| `app.js` | Main logic |
| `firebase-config.js` | Firebase setup (UPDATE!) |
| `auth-service.js` | Login/Auth |
| `database-service.js` | CRUD operations |
| `sync-manager.js` | Real-time sync + offline |
| `functions-index.js` | Cloud Functions (deploy) |
| `firestore-security-rules.txt` | Access control |
| `DEPLOYMENT.md` | 30-min quickstart |
| `FIREBASE_SETUP.md` | Complete guide |
| `ARCHITECTURE.md` | Technical details |
| `README.md` | User guide |

---

## 🔥 FIREBASE COLLECTIONS

### users
```json
{
  "user_id": "auth-uid",
  "name": "John",
  "email": "john@example.com"
}
```

### rooms
```json
{
  "room_id": "auto",
  "room_name": "Apt 301",
  "members": [{"user_id": "uid1", "name": "John"}],
  "month_start": "2025-11-01"
}
```

### expenses
```json
{
  "room_id": "room-id",
  "user_id": "who-paid",
  "title": "Groceries",
  "amount": 2500,
  "category": "food",
  "date": "2025-11-12"
}
```

### settlements
```json
{
  "room_id": "room-id",
  "from_user_id": "uid-a",
  "to_user_id": "uid-b",
  "amount": 1250,
  "month": 10,
  "year": 2025
}
```

### archives
```json
{
  "room_id": "room-id",
  "month": 10,
  "year": 2025,
  "total_amount": 5000,
  "total_expenses": 15
}
```

---

## 💻 KEY FUNCTIONS

### User Functions
```javascript
authService.registerUser(email, password, name)
authService.loginUser(email, password)
authService.logoutUser()
authService.getCurrentUser()
```

### Room Functions
```javascript
dbService.createRoom(roomName, members, userId)
dbService.getRoom(roomId)
dbService.updateRoom(roomId, data)
```

### Expense Functions
```javascript
dbService.addExpense(roomId, expense)
dbService.getExpenses(roomId, month)
dbService.deleteExpense(expenseId)
```

### Settlement Functions
```javascript
dbService.calculateSettlements(roomId, month)
dbService.saveSettlements(roomId, month, settlements)
```

### Sync Functions
```javascript
syncManager.initializeRoomSync(roomId, callback)
syncManager.queueOperation(operation)
syncManager.syncQueuedOperations()
```

### Archive Functions
```javascript
dbService.archiveMonth(roomId, month)
dbService.resetMonthlyData(roomId)
manualArchiveAndReset(roomId) // Cloud Function
```

---

## 🔐 SECURITY RULES (Summary)

| Collection | Can Read | Can Write |
|-----------|----------|-----------|
| users | Own user only | Own user only |
| rooms | Room members | Room members |
| expenses | Room members | Room members |
| settlements | Room members | System only |
| archives | Room members | System only |

---

## 🌐 REAL-TIME SYNC

### Automatic Sync
```
Firestore Change → Listener → Cache → UI Update
```

### Offline Mode
```
Action → LocalStorage Queue → Connection OK → Sync → Update
```

### Monitor Connection
```javascript
syncManager.monitorConnection((isOnline) => {
    if (isOnline) console.log("✅ Online");
    else console.log("⚠️ Offline");
});
```

---

## ⏰ CRON JOB (Monthly Archive)

### Schedule
- **When**: 1st of month, 00:00 UTC
- **What**: Archive expenses, reset month
- **Where**: Cloud Scheduler → Cloud Functions

### Manual Trigger
```javascript
manualArchiveAndReset({ roomId: "room-id" })
```

### What It Does
1. Saves all expenses to archives
2. Deletes current month expenses
3. Updates room.month_start
4. Preserves room and members

---

## 📊 DATA FLOW

### Adding Expense
```
Modal Input → addExpense()
    ↓
Online? → dbService.addExpense()
    ↓
Firestore Update → Listener
    ↓
Cache Update → UI Refresh
    ↓
All Devices Sync
```

### Offline Path
```
No Connection → syncManager.queueOperation()
    ↓
Save to localStorage
    ↓
Show "Offline"
    ↓
Connection → Auto-sync
```

---

## 🧪 TESTING

### Create Test Room
1. Open index.html
2. Enter email, name, room name
3. Add 2+ roommates
4. Click "Start Tracking"

### Test Real-Time Sync
1. Open 2 browser tabs
2. Add expense in tab 1
3. See it appear in tab 2 instantly

### Test Offline
1. Go offline (F12 → Network → Offline)
2. Add expense
3. Go online (Network → Online)
4. Verify sync

### Test Archive
1. Add expenses
2. Go to History tab
3. Click "Manual Archive"
4. Verify archived data

---

## 🐛 TROUBLESHOOTING

### "Firebase not initialized"
**Fix**: Check `firebase-config.js` is before `app.js`

### "Expenses not showing"
**Fix**: Check auth state: `console.log(firebase.auth().currentUser)`

### "Sync not working"
**Fix**: Check internet, verify user in room, check console

### "Cron not running"
**Fix**: Deploy functions, check Cloud Scheduler, view logs

---

## 📱 KEYBOARD SHORTCUTS

| Action | Shortcut |
|--------|----------|
| Add Expense | Cmd/Ctrl + E |
| View Settlement | Tab 3 |
| View History | Tab 4 |
| Toggle Offline | F12 (DevTools) |

---

## 💡 BEST PRACTICES

✅ Archive monthly (1st of month)
✅ Check settlement calculations before settling
✅ Verify internet before adding large expenses
✅ Review history quarterly
✅ Update email if needed in settings
✅ Keep room members list updated

❌ Don't share room link publicly
❌ Don't delete archives manually
❌ Don't modify security rules without testing
❌ Don't hardcode credentials in code

---

## 🚀 DEPLOYMENT COMMANDS

### Deploy Everything
```bash
firebase deploy
```

### Deploy Only Functions
```bash
firebase deploy --only functions
```

### Deploy Only Hosting
```bash
firebase deploy --only hosting
```

### View Logs
```bash
firebase functions:log
```

### Test Locally
```bash
firebase emulators:start
```

---

## 📞 HELP RESOURCES

| Topic | Link |
|-------|------|
| Complete Setup | `FIREBASE_SETUP.md` |
| Architecture | `ARCHITECTURE.md` |
| Quick Deploy | `DEPLOYMENT.md` |
| User Guide | `README.md` |
| This Card | `QUICK_REFERENCE.md` |

---

## 🎯 COMMON TASKS

### Add New Member to Room
```javascript
dbService.updateRoom(roomId, {
    members: [...room.members, newMember]
})
```

### Calculate Settlement
```javascript
const settlements = await dbService.calculateSettlements(roomId)
```

### Get Archives
```javascript
const archives = await db.collection('archives')
    .where('room_id', '==', roomId)
    .get()
```

### Manual Sync
```javascript
await syncManager.syncQueuedOperations()
```

---

## 💰 PRICING NOTES

| Item | Free Tier | Usage |
|------|-----------|-------|
| Firestore Storage | 1GB | ✅ Plenty |
| Reads/Day | 50K | ✅ OK for 10 users |
| Writes/Day | 20K | ✅ OK for small rooms |
| Functions | 2M/month | ✅ Monthly cron only |

**For 100+ users**: Budget $5-20/month

---

## 🔗 QUICK LINKS

- 🔥 [Firebase Console](https://console.firebase.google.com)
- ☁️ [Google Cloud Console](https://console.cloud.google.com)
- 📚 [Firebase Docs](https://firebase.google.com/docs)
- 🚀 [Cloud Functions Guide](https://cloud.google.com/functions)
- ⏲️ [Cloud Scheduler Guide](https://cloud.google.com/scheduler)

---

## ✅ LAUNCH CHECKLIST

- [ ] Firebase project created
- [ ] firebase-config.js updated
- [ ] Cloud Functions deployed
- [ ] Security rules published
- [ ] index.html opened
- [ ] Test room created
- [ ] Expenses added
- [ ] Real-time sync verified
- [ ] Offline mode tested
- [ ] History viewed
- [ ] Archive button works

---

## 🎉 YOU'RE READY!

Everything is set up. Time to:
1. Share the link with roommates
2. Create your shared room
3. Start tracking expenses
4. Relax knowing it auto-archives

**Happy expense tracking!** 🏠💰

---

**Print this card for quick reference!**
