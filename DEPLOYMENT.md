# 🚀 SplitNest - Quick Deployment Guide

Complete step-by-step guide to get SplitNest running in 30 minutes.

---

## ⏱️ 30-Minute Quick Start

### Step 1: Create Firebase Project (5 min)

1. Open [Firebase Console](https://console.firebase.google.com/)
2. Click **Create a project**
3. Enter name: `splitnest` (or your choice)
4. Enable Google Analytics: **No** (optional)
5. Click **Create project**
6. Wait for creation to complete

### Step 2: Enable Services (3 min)

#### Enable Authentication
1. Left sidebar → **Authentication**
2. Click **Get Started**
3. Click **Email/Password**
4. Toggle **Enable**
5. Click **Save**

#### Enable Firestore Database
1. Left sidebar → **Firestore Database**
2. Click **Create Database**
3. Choose region close to your users
4. Select **Start in test mode**
5. Click **Enable**

### Step 3: Get Firebase Config (2 min)

1. Project settings (gear icon) → **Project Settings**
2. Scroll to **Your apps** section
3. Click **</>** (Add app) if needed
4. Copy the config object
5. Open `firebase-config.js` in editor
6. Replace `YOUR_*` placeholders with your config

**Example**:
```javascript
const firebaseConfig = {
    apiKey: "AIzaSyD...",
    authDomain: "splitnest-123.firebaseapp.com",
    projectId: "splitnest-123",
    storageBucket: "splitnest-123.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123..."
};
```

### Step 4: Deploy Cloud Functions (10 min)

#### Windows
1. Run `setup-functions.bat`
2. Follow prompts
3. Run: `firebase login`
4. Run: `firebase init` (select Firestore and Functions)
5. Run: `firebase deploy --only functions`

#### Mac/Linux
1. Run: `chmod +x setup-functions.sh`
2. Run: `./setup-functions.sh`
3. Follow prompts
4. Run: `firebase deploy --only functions`

#### Manual (All platforms)
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize
firebase init

# Deploy
firebase deploy --only functions
```

### Step 5: Copy Security Rules (2 min)

1. Firebase Console → **Firestore Database** → **Rules** tab
2. Replace with content from `firestore-security-rules.txt`
3. Click **Publish**

### Step 6: Test! (8 min)

1. Open `index.html` in web browser
2. Create a test room
3. Add expenses
4. Switch to another browser tab
5. Verify real-time sync ✅

---

## 🎯 Deployment Checklist

### Frontend
- [ ] `index.html` - Main UI
- [ ] `app.js` - Application logic
- [ ] `firebase-config.js` - Updated with your config
- [ ] `auth-service.js` - Authentication
- [ ] `database-service.js` - Database ops
- [ ] `sync-manager.js` - Sync/offline

### Backend
- [ ] `functions/index.js` - Cloud Functions
- [ ] `firebase deploy --only functions` - Deployed
- [ ] Cloud Scheduler active - Cron job enabled

### Database
- [ ] Firestore Database - Created
- [ ] Collections auto-created - By first write
- [ ] Security Rules - Published

### Authentication
- [ ] Email/Password - Enabled
- [ ] Test user - Created

---

## 🔧 Configuration Checklist

### firebase-config.js
- [ ] apiKey - Filled
- [ ] authDomain - Filled
- [ ] projectId - Filled
- [ ] storageBucket - Filled
- [ ] messagingSenderId - Filled
- [ ] appId - Filled

### Security Rules
- [ ] Users rules - Set
- [ ] Rooms rules - Set
- [ ] Expenses rules - Set
- [ ] Settlements rules - Set
- [ ] Archives rules - Set

### Cloud Functions
- [ ] monthlyArchiveAndReset - Active
- [ ] manualArchiveAndReset - Active
- [ ] calculateSettlements - Active
- [ ] getArchiveHistory - Active

---

## 🧪 Testing Checklist

### Authentication
- [ ] Can create new room
- [ ] Can login with email
- [ ] Can view user profile

### Expenses
- [ ] Can add expense
- [ ] Can view all expenses
- [ ] Can see recent expenses
- [ ] Categories show correctly

### Sync
- [ ] Real-time updates in another tab
- [ ] Changes persist on refresh
- [ ] Offline mode shows indicator
- [ ] Offline changes sync when online

### Settlement
- [ ] Calculations are correct
- [ ] Shows who owes whom
- [ ] Can mark as settled

### Archive
- [ ] Can view history
- [ ] Can manually archive
- [ ] Monthly cron runs (after 1st of month)
- [ ] Archive shows correct data

---

## 🐛 Quick Troubleshooting

### Firebase not loading
```javascript
// Check in browser console:
console.log(firebase.apps.length); // Should be > 0
console.log(firebase.firestore()); // Should work
```

**Solution**: Ensure Firebase SDK scripts load before `app.js`

### Expenses not showing
**Solution**: 
1. Check user is authenticated: `firebase.auth().currentUser`
2. Check Firestore has data: Firebase Console → Firestore
3. Check room_id is set: Open DevTools → Console

### Sync not working
**Solution**:
1. Check internet connection
2. Check user is in room members
3. Check Firestore rules allow access
4. Check no CORS errors in console

### Cron job not running
**Solution**:
1. Verify deployment: `firebase deploy --only functions`
2. Check Cloud Functions exist: Firebase Console → Functions
3. Check Cloud Scheduler: Google Cloud Console → Scheduler
4. Check function logs: Firebase Console → Functions → Logs

---

## 🚀 Production Deployment

### Before Going Live

1. **Update Security Rules**
   - Change from test mode to production rules
   - Verify all access controls

2. **Setup Monitoring**
   - Enable Cloud Logging
   - Set up alerts for errors

3. **Configure Backups**
   - Enable Firestore backups
   - Test restore process

4. **Plan Capacity**
   - Estimate users and data volume
   - Set billing alerts

### Deployment Options

#### Option 1: Firebase Hosting (Recommended)
```bash
firebase init hosting
firebase deploy --only hosting
```

#### Option 2: GitHub Pages
1. Create GitHub repo
2. Push files to gh-pages branch
3. Enable GitHub Pages in repo settings

#### Option 3: Netlify
1. Connect GitHub repo to Netlify
2. Set build settings (for static files)
3. Deploy

#### Option 4: AWS S3 + CloudFront
1. Create S3 bucket
2. Upload files
3. Create CloudFront distribution
4. Point domain

### Domain Setup

1. Register domain (GoDaddy, Namecheap, etc.)
2. Point to hosting provider's DNS
3. Setup HTTPS (automatic with most providers)

---

## 📊 Monitoring

### Firebase Console
- **Overview**: Real-time usage stats
- **Firestore**: Read/write operations
- **Functions**: Execution stats and logs
- **Authentication**: User sign-ups and logins

### Google Cloud Console
- **Cloud Logging**: Function logs and errors
- **Cloud Scheduler**: Cron job history
- **Billing**: Monitor costs

### Recommended Tools
- **Sentry**: Error tracking
- **LogRocket**: User session recording
- **New Relic**: Performance monitoring

---

## 💰 Cost Estimation

### Firebase Pricing (Free Tier)

| Service | Free Tier | Typical Usage |
|---------|-----------|---------------|
| Firestore | 1GB storage, 50K reads/day | 5-10 users |
| Functions | 2M invocations/month | Auto-archive only |
| Auth | Free | Unlimited |
| Hosting | 10GB/month | Small site |

**Estimated Monthly Cost for 100 Users**: $5-20

---

## 🔐 Security Checklist

- [ ] Security rules deployed
- [ ] HTTPS enabled (if using custom domain)
- [ ] Firebase Auth configured
- [ ] No hardcoded secrets in code
- [ ] Firestore rules tested
- [ ] Backup system configured
- [ ] Error logging enabled

---

## 📞 Support Resources

### Official Docs
- [Firebase Docs](https://firebase.google.com/docs)
- [Cloud Functions Docs](https://cloud.google.com/functions/docs)
- [Cloud Scheduler Docs](https://cloud.google.com/scheduler/docs)

### Community
- [Firebase Community](https://firebase.google.com/community)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/firebase)
- [GitHub Issues](https://github.com/firebase/firebase-js-sdk/issues)

---

## ✅ Success Criteria

Your deployment is successful when:

- ✅ Firebase project created
- ✅ Firestore database active
- ✅ Cloud Functions deployed
- ✅ App loads in browser
- ✅ Can create room
- ✅ Can add expenses
- ✅ Real-time sync works
- ✅ Offline mode works
- ✅ Can view history
- ✅ Monthly cron scheduled

---

## 🎉 You're Done!

Congratulations! Your SplitNest instance is now live.

**Next Steps**:
1. Share with roommates
2. Create your shared room
3. Start tracking expenses
4. Relax knowing it auto-archives monthly

---

## 📈 Optimization Tips

1. **Caching**: Clear browser cache if issues
2. **Indexing**: Let Firestore auto-create indexes
3. **Pagination**: Implement for 1000+ expenses
4. **Archiving**: Run monthly to keep data fresh
5. **Monitoring**: Check logs weekly

---

**For detailed setup instructions, see [FIREBASE_SETUP.md](FIREBASE_SETUP.md)**

**For architecture details, see [ARCHITECTURE.md](ARCHITECTURE.md)**

Happy expense tracking! 🏠💰
