# 🏠 SplitNest - Roommate Expense Tracker

Smart expense tracking and settlement system for roommates with cloud sync and automatic monthly archiving.

## ✨ Features

### Core Features
- ✅ **Real-time Sync**: Changes sync instantly across all devices
- ✅ **Offline Support**: Add expenses offline, auto-sync when online
- ✅ **Smart Settlements**: Automatic calculation of who owes whom
- ✅ **Auto Archive**: Monthly cron job archives and resets data
- ✅ **Cloud Storage**: All data securely stored in Firebase
- ✅ **Multiple Rooms**: Create multiple shared expense rooms
- ✅ **Category Tracking**: Organize by utilities, rent, food, other
- ✅ **Detailed History**: Monthly archives with full expense history

### Security Features
- 🔐 Firebase Authentication
- 🔒 Firestore Security Rules
- 👥 Room-based access control
- 🛡️ Encrypted data transmission

---

## 🚀 Quick Start

### Prerequisites
- Modern web browser
- Firebase account (free tier)
- Internet connection (offline mode supported)

### 5-Minute Setup

1. **Clone/Download the project**
   ```bash
   git clone <repo-url>
   cd rome-expenses
   ```

2. **Create Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create new project
   - Enable Firestore and Authentication

3. **Update Configuration**
   - Copy your Firebase config
   - Update `firebase-config.js`

4. **Deploy Cloud Functions**
   ```bash
   firebase deploy --only functions
   ```

5. **Open in Browser**
   - Open `index.html` in your browser
   - Start tracking expenses!

**For detailed setup, see [FIREBASE_SETUP.md](FIREBASE_SETUP.md)**

---

## 📊 How It Works

### Expense Tracking Flow

```
1. Create Room
   └─ Add roommates

2. Add Expenses
   └─ Specify who paid and amount

3. View Settlements
   └─ See who owes whom

4. Auto-Archive Monthly
   └─ Save history, reset expenses
```

### Data Sync

```
Local Changes
    ↓
Firestore Update
    ↓
Real-time Listener
    ↓
All Devices Update Instantly
```

### Offline Mode

```
No Connection
    ↓
Changes Saved Locally
    ↓
Show "Offline Mode"
    ↓
Connection Restored
    ↓
Auto-Sync Changes
```

---

## 📱 User Guide

### Creating a Room

1. Click "Start Tracking Expenses"
2. Enter your email and name
3. Enter room name (e.g., "Apartment 301")
4. Add roommates one by one
5. Click "Start Tracking Expenses"

### Adding an Expense

1. Click "+ Add New Expense"
2. Fill in details:
   - **Title**: What was purchased (e.g., "Groceries")
   - **Amount**: How much (₹)
   - **Category**: Type of expense
   - **Paid By**: Who paid
   - **Date**: When it happened
   - **Notes**: (Optional) Additional details
3. Click "Add Expense"

### Viewing Settlements

1. Go to "Settlement" tab
2. See who owes whom
3. Click "Mark All as Settled" to archive month

### Checking History

1. Go to "History" tab
2. View all archived months
3. See total expenses per month
4. Click "Manual Archive" to archive current month anytime

---

## 🔧 Configuration

### Firebase Configuration (`firebase-config.js`)

Replace with your Firebase project credentials:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### Security Rules

Default security rules allow:
- Users read/write their own data
- Room members view all room data
- System creates archives

For production, customize `firestore-security-rules.txt`

---

## 📂 Project Structure

```
rome-expenses/
├── index.html                          # Main UI
├── app.js                              # Application logic
├── firebase-config.js                  # Firebase setup
├── auth-service.js                     # Authentication
├── database-service.js                 # Database operations
├── sync-manager.js                     # Real-time sync
├── functions-index.js                  # Cloud Functions
├── firestore-security-rules.txt        # Security rules
├── FIREBASE_SETUP.md                   # Setup guide
├── ARCHITECTURE.md                     # Technical docs
├── setup-functions.sh                  # Helper script
└── README.md                           # This file
```

---

## 🌐 Deployment

### Frontend Deployment

**Option 1: Firebase Hosting**
```bash
firebase init hosting
firebase deploy --only hosting
```

**Option 2: Other Hosting**
- GitHub Pages
- Netlify
- Vercel
- AWS S3

### Backend Deployment

```bash
firebase deploy --only functions
```

---

## 📊 Database Schema

### Collections

| Collection | Purpose | Retention |
|-----------|---------|-----------|
| Users | User profiles | Forever |
| Rooms | Room definitions & members | Forever |
| Expenses | Monthly expenses | Current month |
| Settlements | Settlement records | Current month |
| Archives | Historical data | Forever |

### Example Data

**Room**
```json
{
  "room_name": "Apartment 301",
  "members": [
    {"name": "Alice", "user_id": "uid1"},
    {"name": "Bob", "user_id": "uid2"}
  ],
  "month_start": "2025-11-01"
}
```

**Expense**
```json
{
  "title": "Groceries",
  "amount": 2500,
  "category": "food",
  "paid_by": "uid1",
  "date": "2025-11-12"
}
```

**Settlement**
```json
{
  "from_user": "Bob",
  "to_user": "Alice",
  "amount": 1250,
  "month": "November 2025"
}
```

---

## ⏰ Automatic Features

### Monthly Archive Cron Job

**Runs**: 1st of every month at 00:00 UTC

**Actions**:
- Archives all expenses from previous month
- Saves settlement data
- Deletes current month data
- Resets for new month
- Optional: Sends email notifications

**Trigger**: Cloud Scheduler (automatic)

**Manual Trigger**: "Manual Archive This Month" button in History tab

---

## 🔄 Real-Time Sync

### How It Works

1. **Instant Updates**: Firestore listeners track all changes
2. **Multi-Device**: Changes appear instantly on all devices
3. **Offline Queue**: Offline changes are queued and synced
4. **Automatic Sync**: Connection restored = automatic sync
5. **Cache**: Local cache prevents unnecessary network calls

### Supported Scenarios

✅ One device, real-time updates
✅ Multiple devices, instant sync
✅ Offline -> Online, automatic sync
✅ Batch operations, transactional
✅ Concurrent edits, merge conflict handling

---

## 🛡️ Security

### Authentication
- Email/password login
- Optional: Google Sign-In, GitHub Sign-In
- Secure token management

### Authorization
- Room members can view room data
- Only authenticated users can access
- Separation of user data
- Archives read-only to members

### Data Protection
- All data encrypted in transit (HTTPS)
- Firestore encryption at rest
- No sensitive data in local storage
- Secure disposal of auth tokens

---

## 📈 Performance

### Optimizations
- Local caching reduces API calls
- Indexed queries for fast lookups
- Pagination for large datasets
- Batch operations for consistency
- Real-time listeners only when needed

### Limits (Firebase Free Tier)
- 1GB storage
- 50K reads/day
- 20K writes/day
- Sufficient for small to medium groups

---

## 🐛 Troubleshooting

### Firebase not loading
**Solution**: Check Firebase SDK scripts in HTML are in correct order

### Changes not syncing
**Solution**: 
1. Verify internet connection
2. Check Firestore rules allow access
3. Ensure user is authenticated
4. Check browser console for errors

### Offline mode not working
**Solution**: Enable offline persistence in browser settings

### Cron job not running
**Solution**: 
1. Verify Cloud Scheduler is enabled
2. Check function deployment succeeded
3. Review logs in Cloud Functions

---

## 🚀 Future Enhancements

Potential features for v2:
- 💳 Payment integration (Stripe)
- 📧 Email notifications
- 📊 Expense analytics & charts
- 💬 In-app messaging
- 📱 Mobile app (React Native)
- 🌐 Multi-currency support
- 👥 Expense splits (unequal sharing)
- 📤 Export to CSV/PDF
- 🔄 Recurring expenses
- 🏷️ Tags and filtering

---

## 📝 API Documentation

### Cloud Functions

#### `calculateSettlements(roomId, month?)`
Calculate settlements for a room

**Returns**:
```json
{
  "room_id": "...",
  "total_amount": 5000,
  "per_person": 2500,
  "balances": {
    "user1": {"name": "Alice", "balance": 500},
    "user2": {"name": "Bob", "balance": -500}
  }
}
```

#### `manualArchiveAndReset(roomId)`
Manually archive and reset a room

**Returns**:
```json
{
  "success": true,
  "roomId": "...",
  "month": "November 2025"
}
```

#### `getArchiveHistory(roomId)`
Get all archived months

**Returns**:
```json
{
  "success": true,
  "archives": [
    {
      "month_string": "November 2025",
      "total_expenses": 50,
      "total_amount": 15000
    }
  ]
}
```

---

## 💬 Support

- **Documentation**: See [FIREBASE_SETUP.md](FIREBASE_SETUP.md) and [ARCHITECTURE.md](ARCHITECTURE.md)
- **Issues**: File an issue on GitHub
- **Email**: support@splitnest.com

---

## 📄 License

MIT License - Feel free to use and modify

---

## 🎯 Tips for Best Experience

1. **Mobile**: Use in mobile browser or Progressive Web App
2. **Sharing**: Share room link with roommates
3. **Regular**: Mark as settled monthly for clean slate
4. **History**: Review archives monthly for insights
5. **Backup**: Firestore handles backups automatically

---

## 🙏 Credits

Built with ❤️ using:
- Firebase
- Google Cloud
- Vanilla JavaScript

---

## 🚀 Getting Started

Ready? Let's go!

1. [Set up Firebase](FIREBASE_SETUP.md)
2. [Deploy Cloud Functions](FIREBASE_SETUP.md#6-deploy-cloud-functions)
3. Open `index.html`
4. Create your first room
5. Start tracking expenses! 🎉

---

**Happy expense tracking!** 🏠💰✨
