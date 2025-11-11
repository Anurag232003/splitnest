# 🔗 Join Room Feature - Complete Guide

## Overview

The **Join Room** feature allows roommates to join an existing room without needing to create a new one. The room creator generates a unique 6-character room code that other roommates can use to join.

---

## How It Works

### For the Room Creator 👤

1. **Open the app** → Select **"Create New Room"** tab
2. **Fill in details:**
   - Your Email
   - Your Name
   - Room Name (e.g., "Apartment 301")
   - Add roommates (you can add them as placeholders)
3. **Click "Start Tracking Expenses"**
4. **Get the room code** → You'll see a popup with your **6-character room code**
   - Example: `A7K2M9`
5. **Share the code** with your roommates via:
   - WhatsApp, Telegram, Email, etc.

### For Other Roommates 🤝

1. **Open the app** → Select **"Join Existing Room"** tab
2. **Fill in your details:**
   - Your Name
   - Your Email
   - Room Code (from the creator)
3. **Click "Join Room"**
4. **You're in!** → Now you can see all expenses and add your own

---

## Room Code Features

### What is a Room Code?
- ✅ 6-character unique identifier (e.g., `ABC123`)
- ✅ Uppercase letters and numbers only
- ✅ Easy to share verbally or in text
- ✅ Cannot be guessed (random generation)

### Example Room Codes
```
A7K2M9
BX9L4Q
ZM5R8T
```

### Privacy & Security
- 🔒 Only people with the code can join
- 🔒 The code is not stored on the server (demo mode)
- 🔒 Each room has a unique code
- ⚠️ Currently works locally (in demo mode)

---

## Step-by-Step Examples

### Example 1: Room Creator (Raj)

```
1. Opens app → "Create New Room" tab
2. Enters:
   - Email: raj@gmail.com
   - Name: Raj
   - Room Name: Beach House
   - Adds roommate: "Priya" and "Amit"
3. Clicks "Start Tracking Expenses"
4. Gets popup: "Room Code: A7K2M9"
5. Shares code with Priya and Amit
```

### Example 2: Roommate Joining (Priya)

```
1. Opens app → "Join Existing Room" tab
2. Enters:
   - Name: Priya
   - Email: priya@gmail.com
   - Room Code: A7K2M9 (from Raj)
3. Clicks "Join Room"
4. Success! ✅ Now in Raj's room
5. Can see all expenses
6. Can add her own expenses
```

---

## FAQ

### Q: Can I change the room code after creating a room?
**A:** Not yet. In future versions, you can regenerate a new code.

### Q: What if I forget the room code?
**A:** Reset the app and create a new room. Share the new code with roommates.

### Q: Can two people join with the same code?
**A:** Yes! The code is shared among all roommates. That's the point 😊

### Q: Is the room code case-sensitive?
**A:** No, it's automatically converted to uppercase.

### Q: What if someone enters a wrong code?
**A:** They'll get an error. Ask the room creator to verify the correct code.

### Q: Can I be in multiple rooms?
**A:** Not at the same time. You can reset and join a different room, but you can't be in two rooms simultaneously.

### Q: Does the room code work across devices?
**A:** In demo mode, it's local to each browser. When using Firebase emulator/cloud, it works across devices!

---

## Data Storage

### Local Storage (Demo Mode)
- Room data stored in browser localStorage
- Data persists between page refreshes
- Data lost when cache is cleared
- Not shared with other devices

### Firebase Cloud (Future)
- Room data synced in real-time
- Access from any device
- Persistent storage
- Requires Firebase setup

---

## Troubleshooting

### Issue: "Room code must be 6 characters"
**Solution:** Make sure the code is exactly 6 characters (letters + numbers)

### Issue: Can't find the room code
**Solution:** The creator should click "Start Tracking Expenses" and wait for the popup with the code

### Issue: Joined room but no expenses visible
**Solution:** The room creator needs to add expenses first. Check if you're in the right room.

### Issue: Data not syncing between devices
**Solution:** Currently, demo mode is local-only. Set up Firebase emulator for real-time sync across devices.

---

## Best Practices

✅ **DO:**
- Share the code via secure messaging (not in public chats)
- Ask roommates to confirm when they join
- Create a room with a clear name (so roommates know they're in the right room)
- Save the room code somewhere safe

❌ **DON'T:**
- Share the code publicly on social media
- Give the code to people who aren't roommates
- Forget to tell roommates about the code!

---

## How Room Codes Work Behind the Scenes

```javascript
// Code generation (6 random characters)
function generateRoomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;  // Example: A7K2M9
}

// Room storage (in localStorage)
localStorage.setItem('room_A7K2M9', JSON.stringify(roomData));

// Room retrieval (when someone joins)
const room = JSON.parse(localStorage.getItem('room_A7K2M9'));
```

---

## What Data is Shared?

When you join a room, you can see:
- ✅ All expenses added by anyone in the room
- ✅ Who paid for each expense
- ✅ Settlement calculations
- ✅ Room members and their names
- ✅ Monthly archives

You can also:
- ✅ Add your own expenses
- ✅ View settlement details
- ✅ Export/archive monthly data

---

## Future Enhancements

🚀 **Coming Soon:**
- [ ] Generate new room codes
- [ ] Invite friends with email/phone
- [ ] Room privacy settings
- [ ] Remove members from room
- [ ] Room history and logs
- [ ] QR code for quick joining

---

## Need Help?

If you have issues:
1. Check the browser console (F12)
2. Make sure the room code is correct
3. Try refreshing the page
4. Try resetting the app and joining again
5. Contact the room creator

---

## Summary

| Feature | Details |
|---------|---------|
| **Code Format** | 6 uppercase alphanumeric characters |
| **Code Generation** | Automatic when room is created |
| **Sharing Method** | Manual (copy-paste, text, email, etc.) |
| **Join Process** | Name + Email + Room Code → Join |
| **Data Visibility** | All expenses, settlements, history |
| **Storage** | Browser localStorage (demo mode) |
| **Devices** | Same browser only (demo mode) |

---

**Happy rooming! 🏠**
