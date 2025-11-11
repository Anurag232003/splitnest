# 🧪 SplitNest - Manual Testing Guide

Quick reference for testing the app in your browser.

---

## ⚡ Quick Start (5 minutes)

### Step 1: Open the App
```bash
# Open index.html in any modern browser
# File → Open → d:\flutter learn\rome expenses\index.html
# Or: Right-click index.html → Open with → Chrome/Firefox/Safari
```

### Step 2: Create a Room
1. **Email**: your@email.com
2. **Name**: Your Name
3. **Room Name**: Test Room
4. Click **"Start Tracking Expenses"**
5. ✅ You should see the room code (6 characters)
6. ✅ Dashboard loads with empty state

### Step 3: Add an Expense
1. Click **"+ Add New Expense"** button
2. Fill in:
   - Title: "Groceries"
   - Amount: 500
   - Category: Food
   - Paid By: Your Name
   - Date: Today
3. Click **"Add Expense"**
4. ✅ Expense appears in Dashboard

### Step 4: Check Settlement
1. Go to **Settlement** tab
2. ✅ Shows your balance (you paid ₹500)
3. Click **"Mark All as Settled"**
4. ✅ Settlement clears

---

## 📸 Feature Testing (Detailed)

### 1. Receipt Scanner 📷 (2-3 minutes)

**Test 1: OCR with Image**
```
1. Go to Scanner tab
2. Click "Upload receipt image"
3. Select any receipt/bill image from your phone/computer
4. Click "📷 Scan Receipt"
5. Wait 10-30 seconds (shows progress)
6. ✅ Receipt text should appear in textarea
7. ✅ Amount, shop, category auto-filled below
8. Click "Fill Expense Form"
9. ✅ Modal opens with pre-filled data
10. Confirm or edit
11. Click "Add Expense"
12. ✅ Expense added to dashboard
```

**Test 2: Manual Text Paste**
```
1. Go to Scanner tab
2. Paste receipt text in textarea:
   "Swiggy - Biryani + Chai - ₹450 - Nov 12"
3. Click "🔍 Extract & Auto-Fill"
4. ✅ Amount (450), Shop (Swiggy), Category (Food) extracted
5. Click "Fill Expense Form"
6. ✅ Form auto-fills, can add expense
```

**Expected Results**:
- ✅ OCR extracts text in 10-30 seconds
- ✅ If OCR fails, show error and ask for manual paste
- ✅ Amount, shop, category auto-detected
- ✅ Form auto-fills and opens modal

---

### 2. AI Chat Assistant 🤖 (3-5 minutes)

**Test 1: Local AI (No API Key)**
```
1. Go to "AI Assistant" tab
2. Type: "I paid 200 for coffee"
3. Click "Send"
4. ✅ Expense auto-added (shows "✅ Added: coffee (₹200)")
5. Type: "How much did I spend?"
6. Click "Send"
7. ✅ AI responds with total (₹700 if including previous)
8. Type: "Who should pay next?"
9. Click "Send"
10. ✅ AI suggests based on spending patterns
```

**Test 2: Voice Input 🎤**
```
1. Go to "AI Assistant" tab
2. Click "🎤 Voice" button
3. Speak clearly: "I paid 300 for dinner"
4. ✅ Button shows "🎤 Listening..."
5. ✅ Your speech transcribed to input box
6. Click "Send"
7. ✅ Expense added
```

**Test 3: OpenAI Integration (Optional)**
```
1. Get OpenAI API key from https://platform.openai.com/api/keys
2. Go to "AI Assistant" tab
3. Paste key in "OpenAI Configuration" box
4. Click "Set API Key"
5. ✅ Alert: "✅ OpenAI API key configured!"
6. Type: "Based on our expenses, who paid the most?"
7. Click "Send"
8. ✅ GPT responds with smart analysis
9. Test: Close browser, reopen app
10. ✅ Chat history persists
11. ✅ Previous messages still there
12. Click "Clear Chat" to reset
```

**Expected Results**:
- ✅ Local AI handles basic queries
- ✅ Voice transcribes accurately (in quiet environment)
- ✅ OpenAI provides detailed analysis when API key set
- ✅ Chat history persists across sessions
- ✅ Smooth fallback from OpenAI → Local AI if API fails

---

### 3. Room Management 🏠 (3-5 minutes)

**Test 1: Create & Share Room**
```
1. On setup screen, fill form
2. Click "Start Tracking Expenses"
3. ✅ Dashboard appears
4. Room code shown somewhere (check console if not visible)
5. Share code with roommate
```

**Test 2: Join Existing Room**
```
1. In SAME browser, click "Reset App"
2. ✅ Returns to setup screen
3. Click "🔗 Join Existing Room" tab
4. Enter:
   - Your Name: Roommate Name
   - Your Email: roommate@email.com
   - Room Code: [code from creator]
5. Click "Join Room"
6. ✅ Success message: "✅ Joined room successfully!"
7. Dashboard loads
8. ✅ You see same expenses as creator (room synced)
```

**Test 3: Leave Room**
```
1. Go to Profile tab
2. Click "Leave Room"
3. ✅ Confirmation dialog
4. Confirm
5. ✅ Returns to setup screen
6. Can create new room or join different one
```

**Expected Results**:
- ✅ Room code is 6 characters
- ✅ Joining with wrong code shows error
- ✅ Same room expenses visible to all members
- ✅ Can leave and rejoin different rooms

---

### 4. Settlement Calculations ⚖️ (2 minutes)

**Test 1: Fair Split**
```
1. Add expenses from different people:
   - You: ₹600
   - Friend: ₹400
2. Go to Settlement tab
3. ✅ Shows: "Friend owes you ₹100"
   (because you paid 600, friend paid 400, split should be 500 each)
4. Click "Mark All as Settled"
5. ✅ Settlements clear
```

**Test 2: Multiple Roommates**
```
1. Add 3+ expenses from different people
2. Go to Settlement tab
3. ✅ Shows matrix of who owes whom
4. Verify math manually
5. ✅ Calculations should be accurate
```

**Expected Results**:
- ✅ Settlement math is correct
- ✅ Handles multiple roommates
- ✅ Can mark as settled
- ✅ Settlements reappear after new expense

---

### 5. Data Persistence 💾 (2 minutes)

**Test 1: Offline Storage**
```
1. Add 5 expenses
2. Go to Profile tab
3. ✅ All data visible
4. Close browser completely
5. Reopen app
6. ✅ All expenses still there
7. All data persisted to localStorage
```

**Test 2: Chat History**
```
1. Go to AI Assistant
2. Send 5+ messages
3. Click some other tab
4. Click back to AI Assistant
5. ✅ All previous messages still visible
6. Close browser, reopen
7. ✅ Chat history persists
```

**Expected Results**:
- ✅ No internet needed
- ✅ Data survives refresh
- ✅ Data survives browser restart
- ✅ Works in demo mode without Firebase

---

### 6. Insights & Budget Prediction 📊 (2 minutes)

**Test 1: Monthly Insights**
```
1. Add 10+ expenses with various categories
2. Go to "Insights" tab
3. ✅ Shows spending summary
4. ✅ Shows category breakdown
5. ✅ Recommendations appear
```

**Test 2: Budget Forecast**
```
1. Set monthly budget: 15000
2. Add expenses totaling: 12000
3. Click "Calculate Forecast"
4. ✅ Shows: "On track, ₹3000 remaining"
5. Add more expense (15500 total)
6. Click "Calculate Forecast" again
7. ✅ Shows: "⚠️ Over budget by ₹500"
```

**Expected Results**:
- ✅ Insights reflect added expenses
- ✅ Budget forecast updates dynamically
- ✅ Savings suggestions provided

---

### 7. Profile & Settings 👤 (2 minutes)

**Test 1: View Profile**
```
1. Go to Profile tab
2. ✅ Shows your name, email, user ID
3. ✅ Shows room code
4. ✅ Lists all room members
```

**Test 2: Update Profile**
```
1. Enter new name: "New Name"
2. Click "Save Changes"
3. ✅ Profile updates
4. Close and reopen
5. ✅ Changes persist
```

**Test 3: Export Data**
```
1. Go to Profile tab
2. Click "Export Room Data"
3. ✅ JSON file downloads
4. Open in text editor
5. ✅ Contains all expenses, roommates, settlements
```

**Expected Results**:
- ✅ Profile shows correct info
- ✅ Can update display name
- ✅ Changes persist
- ✅ Can export data as JSON

---

### 8. UI/Navigation 🧭 (1 minute)

**Test Tab Switching**
```
1. Click each tab:
   - Dashboard ✅
   - Expenses ✅
   - Settlement ✅
   - Insights ✅
   - Scanner ✅
   - AI Assistant ✅
   - History ✅
   - Profile ✅
2. Each should load without errors
3. No visual glitches
4. Tab styling highlights correctly
```

**Expected Results**:
- ✅ All tabs accessible
- ✅ Content loads correctly
- ✅ No blank screens
- ✅ Responsive on mobile

---

## 🐛 Error Testing

### Test 1: Form Validation
```
1. Try to create room with empty fields
2. ✅ Error message: "Please fill in all fields"
3. Try to join with wrong code length
4. ✅ Error message: "Room code must be 6 characters"
5. Try to add expense with zero amount
6. ✅ Either rejected or handled gracefully
```

### Test 2: Browser Incompatibility
```
1. Test in Chrome (best support)
   ✅ All features work
2. Test in Firefox
   - Voice input may not work
   - ✅ Text input fallback available
3. Test in Safari
   ✅ Most features work
   - Voice: Need iOS 14.5+
4. Test in Edge
   ✅ All features work
```

### Test 3: Network Failures
```
1. In Chrome DevTools:
   - Network tab → Throttle to "Offline"
2. Try to add expense
   ✅ Works (localStorage)
3. Try to chat
   ✅ Local AI responds
4. Try OpenAI API
   ✅ Graceful fallback to local AI
```

---

## 📋 Test Checklist

Print this and check off as you test:

### Setup & Navigation
- [ ] Create room works
- [ ] Room code generated
- [ ] Join room works
- [ ] Tab switching works
- [ ] All 8 tabs load
- [ ] Reset app works

### Expense Management
- [ ] Add expense via form
- [ ] Add expense via voice
- [ ] Add expense via scanner
- [ ] Edit expense works
- [ ] Delete expense works
- [ ] Expenses persist on refresh

### Calculations
- [ ] Dashboard totals correct
- [ ] Settlement calculations accurate
- [ ] Fair split works
- [ ] Multiple roommates handled

### AI Features
- [ ] Local AI chat works
- [ ] Voice input transcribes
- [ ] OpenAI integration works
- [ ] Chat history persists
- [ ] Receipt scanner extracts text
- [ ] Insights load correctly

### Edge Cases
- [ ] Wrong room code shows error
- [ ] Empty expense form rejected
- [ ] Offline mode works
- [ ] Browser restart preserves data
- [ ] Voice unavailable shows fallback

### Mobile Responsive
- [ ] Works on desktop
- [ ] Works on tablet
- [ ] Works on mobile
- [ ] Text readable
- [ ] Buttons clickable

---

## 🆘 Troubleshooting

### "OCR not ready" or taking very long
- **Cause**: Tesseract.js still loading (first use)
- **Fix**: Wait 30 seconds, try again
- **Alternative**: Paste receipt text manually

### Voice input not working
- **Cause**: Browser doesn't support Web Speech API
- **Supported**: Chrome, Edge, Safari (iOS 14.5+)
- **Fix**: Use text input instead

### OpenAI returns error
- **Cause**: Invalid API key, quota exceeded, network down
- **Fix**: 
  1. Check key at openai.com
  2. Verify billing enabled
  3. App automatically falls back to local AI

### Chat history lost
- **Cause**: Private/Incognito browsing disables localStorage
- **Fix**: Use normal browsing mode

### Room not found when joining
- **Cause**: Code is wrong or from different session
- **Fix**: Creator and joiner must be in same session
  - Or: Creator shares code immediately after creating

---

## 📊 Performance Expectations

| Operation | Expected Time |
|-----------|----------------|
| App load | < 1 second |
| Create room | < 500ms |
| Join room | < 500ms |
| Add expense | < 500ms |
| Settlement calc | < 100ms |
| OCR scan | 10-30 seconds ⏳ |
| Local chat response | < 500ms |
| OpenAI chat response | 1-3 seconds |

---

## 🎯 Success Criteria

App is ready for deployment if:
- ✅ All 8 tabs load without errors
- ✅ Can create and join rooms
- ✅ Expenses add and calculate correctly
- ✅ Settlements show accurate results
- ✅ Data persists on refresh
- ✅ Chat (local and OpenAI) responds
- ✅ Voice input works in Chrome/Edge
- ✅ OCR processes images (or shows manual fallback)
- ✅ No console errors on normal usage
- ✅ Works offline with localStorage

---

**Happy Testing! 🚀**

Report any issues you find with:
- Browser & version
- Steps to reproduce
- Expected vs actual behavior
- Console error messages (F12)
