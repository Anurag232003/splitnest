# SplitNest - Complete Backend Setup Guide

## 🚀 Quick Start

### Prerequisites
- Firebase Project (free tier works)
- Node.js 14+ (for Cloud Functions)
- npm or yarn

---

## 📋 Setup Steps

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Enter project name: `splitnest` (or your choice)
4. Enable Google Analytics (optional)
5. Click "Create project"

### 2. Configure Firebase Authentication

1. In Firebase Console, go to **Authentication**
2. Click **Get Started**
3. Enable sign-in methods:
   - Email/Password
   - (Optional) Google Sign-In
   - (Optional) GitHub Sign-In

### 3. Create Firestore Database

1. Go to **Firestore Database**
2. Click **Create Database**
3. Choose region (closest to your users)
4. Select **Start in test mode** (for development; use production rules later)
5. Click **Enable**

### 4. Set Security Rules

1. Go to **Firestore Database** → **Rules** tab
2. Replace content with the rules from `firestore-security-rules.txt`
3. Click **Publish**

### 5. Get Firebase Config

1. Go to **Project Settings** (gear icon)
2. Scroll to **Firebase SDK snippet**
3. Select **Config** option
4. Copy the config object
5. In `firebase-config.js`, replace the placeholder config with your actual config

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### 6. Deploy Cloud Functions

#### Install Firebase CLI
```bash
npm install -g firebase-tools
```

#### Initialize Firebase Functions
```bash
firebase login
firebase init functions
```

#### Create functions directory structure
```
functions/
├── package.json
├── .eslintrc.json
└── index.js
```

#### Copy function code
- Copy content from `functions-index.js` to `functions/index.js`

#### Install dependencies in functions folder
```bash
cd functions
npm install firebase-admin --save
```

#### Deploy
```bash
firebase deploy --only functions
```

You should see output like:
```
✔  Deploy complete!

Function URL (calculateSettlements): https://...
Function URL (getArchiveHistory): https://...
Function URL (manualArchiveAndReset): https://...
Function URL (monthlyArchiveAndReset): ...
```

### 7. Enable Cloud Scheduler (for cron job)

1. Go to **Cloud Functions**
2. Find `monthlyArchiveAndReset` function
3. It should automatically be scheduled (pub/sub trigger)
4. To verify, go to **Cloud Scheduler** and look for the trigger

---

## 📊 Database Schema

### Users Collection
```json
{
  "user_id": "string (uid from auth)",
  "name": "string",
  "email": "string",
  "created_at": "timestamp",
  "updated_at": "timestamp"
}
```

### Rooms Collection
```json
{
  "room_id": "string (auto-generated)",
  "room_name": "string",
  "month_start": "timestamp",
  "members": [
    {
      "user_id": "string",
      "name": "string",
      "joined_date": "timestamp"
    }
  ],
  "created_by": "string",
  "created_at": "timestamp",
  "updated_at": "timestamp",
  "status": "string (active/inactive)"
}
```

### Expenses Collection
```json
{
  "expense_id": "string (auto-generated)",
  "room_id": "string",
  "user_id": "string",
  "title": "string",
  "amount": "number",
  "category": "string (utilities/rent/food/other)",
  "date": "timestamp",
  "notes": "string",
  "created_at": "timestamp",
  "updated_at": "timestamp"
}
```

### Settlements Collection
```json
{
  "settlement_id": "string (auto-generated)",
  "room_id": "string",
  "month": "number (0-11)",
  "year": "number",
  "from_user_id": "string",
  "to_user_id": "string",
  "amount": "number",
  "settled": "boolean",
  "created_at": "timestamp"
}
```

### Archives Collection
```json
{
  "archive_id": "string (auto-generated)",
  "room_id": "string",
  "room_name": "string",
  "month": "number (0-11)",
  "year": "number",
  "month_string": "string (e.g., 'November 2025')",
  "total_expenses": "number",
  "total_amount": "number",
  "expenses_by_category": "object",
  "expenses_by_user": "object",
  "settlements_count": "number",
  "members": "array",
  "archived_at": "timestamp",
  "archived_by": "string"
}
```

---

## 🔄 Real-Time Sync Features

### Automatic Sync
- Firestore listeners track changes in real-time
- UI updates automatically when data changes
- Changes sync across all devices instantly

### Offline Support
- Expenses added offline are queued locally
- Firebase handles offline persistence automatically
- Queued operations sync when connection restored
- See `sync-manager.js` for queue management

### Listeners
The app listens to:
1. **Room updates** - Changes in room members or settings
2. **Expenses** - New, updated, or deleted expenses
3. **Settlements** - Settlement calculations and updates

---

## ⏰ Monthly Cron Job

### How It Works

**Schedule**: 1st of every month at 00:00 UTC
- Runs automatically via Cloud Scheduler
- Can also be triggered manually via `manualArchiveAndReset` function

### What It Does

1. **Archives the past month**:
   - Saves all expenses to Archives collection
   - Calculates total amount per category
   - Tracks who paid how much
   - Records number of settlements

2. **Resets for new month**:
   - Deletes all expenses from current month
   - Deletes all settlements
   - Updates `room.month_start` to current date
   - Keeps room and members intact

3. **Optional**: Send notifications to room members

### Verification

To verify the cron job is working:

1. Go to **Cloud Scheduler** in Google Cloud Console
2. Look for scheduled job (might be named based on function)
3. Check execution history
4. View function logs in **Cloud Functions** → Logs

### Manual Trigger

In the app's History tab, click "Manual Archive This Month" to:
- Manually archive current month anytime
- Useful for month-end management
- Calls `manualArchiveAndReset` Cloud Function

---

## 🛡️ Security Rules

### Features
- ✅ Users can only access their own data
- ✅ Room members can view/edit expenses
- ✅ Only room members see settlements
- ✅ System can create archives (from Cloud Functions)
- ✅ Users cannot delete archives

### Testing Rules

1. Deploy test rules from `firestore-security-rules.txt`
2. Use Firebase emulator for local testing:
   ```bash
   firebase emulators:start
   ```

---

## 🧪 Testing

### Local Testing with Emulator

```bash
firebase init emulators
firebase emulators:start
```

This starts:
- Firestore Emulator (port 8080)
- Auth Emulator (port 9099)
- Functions Emulator (port 5001)

### Test the App

Open `index.html` in browser and test:

1. Create a new room with members
2. Add expenses
3. Verify real-time sync across tabs
4. Go offline and add expense
5. Go back online and verify sync
6. Click "Manual Archive" and verify month is archived

---

## 📱 Deployment

### Frontend (index.html + JS files)

**Option 1: Firebase Hosting**
```bash
firebase init hosting
firebase deploy --only hosting
```

**Option 2: Any static host**
- GitHub Pages
- Netlify
- Vercel
- AWS S3 + CloudFront

### Backend (Cloud Functions)

Already deployed via `firebase deploy --only functions`

To update:
```bash
firebase deploy --only functions
```

---

## 🐛 Troubleshooting

### Issue: Firebase not initialized
**Solution**: Ensure `firebase-config.js` is loaded before `app.js`

### Issue: Expenses not syncing
**Solution**: 
1. Check Firestore security rules
2. Verify user is authenticated
3. Check browser console for errors
4. Verify room_id is set correctly

### Issue: Cron job not running
**Solution**:
1. Check Cloud Scheduler is enabled
2. Verify function deployment succeeded
3. Check function logs for errors
4. Ensure Cloud Functions API is enabled

### Issue: Offline mode not working
**Solution**:
1. Enable Firestore offline persistence (done by default in config)
2. Check localStorage is enabled in browser
3. Verify sync queue is being saved

---

## 📈 Monitoring & Logging

### Firebase Console
- **Functions**: View logs and execution stats
- **Firestore**: Monitor read/write operations
- **Authentication**: Track user sign-ups and logins

### Cloud Logging
Access via [Google Cloud Console](https://console.cloud.google.com/logs)

---

## 💡 Pro Tips

1. **Batching Operations**: Use Firestore batch operations for consistency
2. **Indexing**: Firestore suggests indexes for complex queries
3. **Pagination**: Implement pagination for large expense lists
4. **Caching**: SyncManager caches data locally for faster UI
5. **Error Handling**: All async operations have try-catch blocks

---

## 🔐 Best Practices

1. ✅ Always validate data on backend (Cloud Functions)
2. ✅ Use security rules to enforce access control
3. ✅ Implement rate limiting for critical operations
4. ✅ Monitor costs in Firebase Console
5. ✅ Use test mode rules during development only
6. ✅ Set up email notifications for important events

---

## 📞 Support & Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules Guide](https://firebase.google.com/docs/firestore/security/start)
- [Cloud Functions Guide](https://firebase.google.com/docs/functions)
- [Cloud Scheduler Guide](https://cloud.google.com/scheduler/docs)

---

## 🎯 Next Steps

1. ✅ Create Firebase project
2. ✅ Configure authentication
3. ✅ Set up Firestore database
4. ✅ Update `firebase-config.js`
5. ✅ Deploy Cloud Functions
6. ✅ Deploy frontend
7. ✅ Test the app
8. ✅ Monitor with Firebase Console

Happy expense tracking! 🎉
