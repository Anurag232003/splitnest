# SplitNest - File Structure & Architecture

## 📁 Project Structure

```
rome expenses/
├── index.html                    # Main UI
├── app.js                        # Main application logic
├── firebase-config.js            # Firebase initialization
├── auth-service.js               # Authentication handling
├── database-service.js           # Database operations
├── sync-manager.js               # Real-time sync & offline support
├── functions-index.js            # Cloud Functions (deploy to Firebase)
├── firestore-security-rules.txt  # Firestore security rules
├── FIREBASE_SETUP.md             # Setup & deployment guide
├── ARCHITECTURE.md               # This file
├── functions/                    # Firebase Cloud Functions folder
│   ├── package.json
│   ├── .eslintrc.json
│   └── index.js                  # Copy functions-index.js content here
├── package.json                  # Dependencies (if using Node.js locally)
└── README.md                     # User guide
```

---

## 🏗️ Architecture Overview

### Layers

```
┌─────────────────────────────────────────┐
│         UI Layer (HTML/CSS)             │  index.html
├─────────────────────────────────────────┤
│      Application Logic (app.js)         │  Handles user interactions
├─────────────────────────────────────────┤
│     Service Layer                       │
│  ┌─────────────────────────────────────┐│
│  │  Auth Service  │  Database Service  ││
│  │  Sync Manager  │                    ││
│  └─────────────────────────────────────┘│
├─────────────────────────────────────────┤
│      Firebase SDK                       │  Authentication, Firestore
│      Cloud Functions                    │  (Cron jobs, calculations)
├─────────────────────────────────────────┤
│      Google Cloud                       │  Firestore, Cloud Scheduler
└─────────────────────────────────────────┘
```

---

## 📄 File Descriptions

### Frontend Files

#### `index.html`
- Main HTML structure
- CSS styling (responsive design)
- Modal for adding expenses
- History tab for archives
- Real-time connection status indicator

**Key Sections**:
- Setup screen (room creation)
- Main app (dashboard, expenses, settlement, history)
- Expense modal

#### `app.js` (Main Application Logic)
**Responsibilities**:
- Initialize Firebase services
- Handle authentication
- Manage room and expense operations
- Manage real-time sync
- Handle UI updates
- Offline queue management

**Key Functions**:
```javascript
startApp()              // Initialize room and start tracking
addExpense()            // Add new expense to Firestore
updateDashboard()       // Update all UI displays
settleUp()              // Archive month and reset
manualArchive()         // Trigger manual archiving
switchTab()             // Handle tab navigation
resetApp()              // Clear and reset
```

#### `firebase-config.js`
- Initializes Firebase app
- Configures Firestore and Auth
- Enables offline persistence
- Exports `firebaseDB` and `firebaseAuth` globally

#### `auth-service.js`
**Class**: `AuthService`

**Methods**:
```javascript
registerUser(email, password, displayName)
loginUser(email, password)
logoutUser()
getCurrentUser()
isUserLoggedIn()
onAuthStateChanged(callback)
sendPasswordResetEmail(email)
updateUserEmail(newEmail)
updateUserPassword(newPassword)
```

#### `database-service.js`
**Class**: `DatabaseService`

**Collections Managed**:
- Users
- Rooms
- Expenses
- Settlements
- Archives

**Key Methods**:
```javascript
// User operations
createUser(userId, name, email)
getUser(userId)
updateUser(userId, data)

// Room operations
createRoom(roomName, members, userId)
getRoom(roomId)
updateRoom(roomId, data)

// Expense operations
addExpense(roomId, expense)
getExpenses(roomId, month)
deleteExpense(expenseId)
updateExpense(expenseId, data)

// Settlement calculations
calculateSettlements(roomId, month)
saveSettlements(roomId, month, settlements)
getSettlements(roomId, month)

// Real-time listeners
onRoomUpdate(roomId, callback)
onExpensesUpdate(roomId, callback)
onSettlementsUpdate(roomId, callback)

// Archive operations
archiveMonth(roomId, month)
resetMonthlyData(roomId)
```

#### `sync-manager.js`
**Class**: `SyncManager`

**Features**:
- Real-time sync initialization
- Offline operation queuing
- LocalStorage persistence
- Connection monitoring
- Automatic sync on reconnect

**Key Methods**:
```javascript
initializeRoomSync(roomId, onUpdateCallback)
stopRoomSync(roomId)
queueOperation(operation)
syncQueuedOperations()
getCachedRoom(roomId)
getCachedExpenses(roomId)
getCachedSettlements(roomId)
monitorConnection(onConnectionChange)
```

---

### Backend Files

#### `functions-index.js`
**Deploy to Firebase Cloud Functions**

**Functions**:

1. **monthlyArchiveAndReset** (Scheduled Function)
   - Trigger: Pub/Sub cron (1st of month, 00:00 UTC)
   - Archives all expenses for the month
   - Creates settlement records
   - Resets room for new month
   - Called automatically by Cloud Scheduler

2. **manualArchiveAndReset** (Callable Function)
   - Trigger: Called from app when user clicks "Manual Archive"
   - Same as monthly, but on-demand
   - Returns archive summary

3. **getArchiveHistory** (Callable Function)
   - Fetch all archived months for a room
   - Returns array of archive documents
   - Sorted by date (newest first)

4. **calculateSettlements** (Callable Function)
   - Calculate who owes whom
   - Used for settlement tab
   - Returns array of settlement transactions

**Helper Functions**:
```javascript
archiveAndResetRoom(roomId, archiveDate)
notifyRoomMembers(roomId, archiveData)
```

#### `firestore-security-rules.txt`
**Firestore Security Rules**

**Rules by Collection**:

- **users**: Read/write own document only
- **rooms**: Members can read/update, creator can delete
- **expenses**: Members can create/read/update/delete
- **settlements**: Members can read/update, system creates
- **archives**: Members can read, system creates

**Helper Functions**:
```javascript
isSignedIn()           // Check authentication
isUser(userId)         // Check user matches auth
isRoomMember(roomId)   // Check if user is room member
```

---

## 🔄 Data Flow

### Adding an Expense

```
User Input (Modal)
    ↓
app.addExpense()
    ↓
Check if online
    ├─ Yes → dbService.addExpense()
    │         ↓
    │    Firestore updates
    │         ↓
    │    Real-time listener fires
    │         ↓
    │    SyncManager updates cache
    │         ↓
    │    updateDashboard()
    │         ↓
    │    UI updates
    │
    └─ No  → syncManager.queueOperation()
             ↓
        Save to localStorage
             ↓
        Show "Will sync when online"
             ↓
        On reconnect → syncQueuedOperations()
             ↓
        Firestore updates
             ↓
        UI updates
```

### Real-Time Sync

```
Firestore Document Changes
    ↓
Listener (onExpensesUpdate)
    ↓
SyncManager.cache updated
    ↓
Callback fired
    ↓
app.js processes update
    ↓
expenses array updated
    ↓
updateDashboard()
    ↓
UI re-renders instantly
```

### Monthly Archiving

```
Cloud Scheduler (1st of month)
    ↓
monthlyArchiveAndReset function
    ↓
For each active room:
    ├─ Get expenses for month
    ├─ Get settlements
    ├─ Calculate totals
    ├─ Create archive document
    ├─ Delete expenses
    ├─ Delete settlements
    ├─ Update room.month_start
    └─ Send notifications
```

---

## 🔐 Security Architecture

### Authentication Flow

```
User Login/Register
    ↓
Firebase Auth validates
    ↓
auth.onAuthStateChanged fires
    ↓
app.js loads user data
    ↓
currentUser set
```

### Authorization Flow

```
User accesses Firestore
    ↓
Firestore Security Rules check
    ├─ isSignedIn()?
    ├─ isRoomMember()?
    └─ Operation allowed?
    ↓
Grant/Deny access
```

---

## 💾 Data Persistence

### Firestore
- Cloud-hosted, real-time database
- Automatic syncing
- Offline support built-in

### LocalStorage (App)
- Sync queue for offline operations
- Browser cache for faster loading

### Archives Collection
- Historical data preservation
- Monthly snapshots
- Audit trail

---

## 📡 Network Architecture

### Real-Time Sync Path

```
App ↔ Firebase SDK ↔ Firestore ↔ Cloud Functions
  ↓                                    ↓
Local Cache                    Cloud Scheduler
```

### Offline Path

```
App → LocalStorage (Sync Queue)
    ↓
User goes online
    ↓
SyncManager.syncQueuedOperations()
    ↓
Firestore updates
```

---

## 🚀 Deployment Architecture

### Frontend
```
index.html + JS files
    ↓
Firebase Hosting (or any static host)
    ↓
CDN → Users
```

### Backend
```
Cloud Functions (index.js)
    ↓
Cloud Scheduler (Cron trigger)
    ↓
Function executes monthly
```

### Database
```
Firestore
    ↓
Collections: users, rooms, expenses, settlements, archives
    ↓
Security Rules: firestore-security-rules.txt
```

---

## 🔧 Configuration Files

### `firebase-config.js`
Contains Firebase credentials. Must be updated with your project's config.

### `package.json` (Functions)
Dependencies for Cloud Functions:
- `firebase-admin`: Server-side Firebase SDK
- `firebase-functions`: Framework for Cloud Functions

### Security Rules
Define read/write access per collection and operation.

---

## 📊 Database Indexes

Firestore automatically creates indexes for common queries. For optimal performance with large datasets, consider:

```javascript
// Create composite index for:
db.collection('expenses')
  .where('room_id', '==', roomId)
  .where('date', '>=', startDate)
  .where('date', '<', endDate)
  .orderBy('date', 'desc')
```

---

## 🧪 Testing Strategy

### Unit Tests (Functions)
Test individual functions in isolation

### Integration Tests
Test Firebase emulator with full flow

### E2E Tests
Test complete user workflows

### Suggested Tools
- Jest (unit tests)
- Firebase Emulator (integration)
- Cypress/Selenium (E2E)

---

## 📈 Scalability Considerations

### Current Design Handles
- 100+ users per room
- 1000+ expenses per month
- Real-time sync for 10+ devices
- Unlimited monthly archives

### For Larger Scale
- Implement pagination (Cloud Firestore)
- Add data sharding for high-traffic rooms
- Use Cloud Tasks for batch operations
- Implement caching layer (Memorystore)

---

## 🎯 Performance Tips

1. **Firestore Queries**: Limit to 100 documents per query
2. **Real-time Listeners**: Unsubscribe when not needed
3. **Batch Operations**: Group writes into batches
4. **Indexing**: Let Firestore suggest indexes
5. **Caching**: SyncManager caches data locally

---

## 🔌 Integration Points

### Third-Party Services (Optional)

- **Email Notifications**: SendGrid, Mailgun
- **SMS Alerts**: Twilio
- **Analytics**: Google Analytics, Mixpanel
- **Logging**: Sentry, LogRocket
- **Payment**: Stripe (for premium features)

---

## 📚 Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Google Cloud Functions (Node.js)
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Scheduling**: Cloud Scheduler
- **Hosting**: Firebase Hosting (recommended)

---

## 🎓 Learning Path

1. Understand Firestore structure
2. Learn Firebase security rules
3. Understand Cloud Functions
4. Learn Cloud Scheduler
5. Study real-time listeners
6. Understand offline persistence
7. Learn batch operations

---

**For detailed implementation steps, see `FIREBASE_SETUP.md`**
