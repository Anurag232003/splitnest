# SplitNest - Advanced AI Features Guide

## 🎯 Overview
SplitNest now includes 4 powerful AI enhancements that make expense tracking smarter, faster, and more intuitive.

---

## 1. 📸 Image OCR via Tesseract.js

### What It Does
Converts bill/receipt images into text automatically, then extracts:
- **Amount** (₹, $, numbers)
- **Shop name** (store/restaurant)
- **Category** (auto-detected)
- **Date** (if visible)

### How to Use
1. Go to **Scanner** tab
2. Click "Upload receipt image" and select a photo of your bill
3. Wait 10-30 seconds for Tesseract.js to process
4. Review extracted text and auto-filled form fields
5. Click "Fill Expense Form" to confirm

### Technical Details
- **Engine**: Tesseract.js v5 (JavaScript OCR)
- **Languages**: English + Hindi (supports Indian receipts)
- **Fallback**: If OCR fails, you can manually paste text
- **Browser Support**: Chrome, Firefox, Safari, Edge (modern versions)
- **Cost**: Free (runs locally, no API calls)

### Example
```
Receipt Text: "Swiggy Delivery | Biryani | ₹450 | 12/11/2025"
↓ OCR processes...
Amount: 450
Shop: Swiggy
Category: Food (auto-detected)
Date: 2025-11-12
```

---

## 2. 💬 Persistent Chat History

### What It Does
Saves all your chat conversations so you don't lose context:
- Every message (yours and AI's) is stored locally
- History persists across browser sessions
- Full context available for smarter responses

### How to Use
1. Go to **AI Assistant** tab
2. Chat normally - messages save automatically
3. Close browser and reopen - history is preserved
4. Click "Clear Chat" button to delete history if needed

### Technical Details
- **Storage**: Browser localStorage (per device/profile)
- **Limit**: Stores up to 50 recent messages
- **Privacy**: Data never leaves your device
- **Export**: You can export as part of room data

### Example Chat Flow
```
You: "I paid 500 for groceries"
AI: ✅ Added: groceries (₹500)...

You: "Total so far?"
AI: 💰 Total expenses: ₹8,450...

[Chat history persists even after closing browser]
```

---

## 3. 🎤 Voice Input via Web Speech API

### What It Does
Speak expense entries naturally - AI converts speech to text:
- **Supported**: English (India), English (US), English (UK)
- **Auto-parse**: Voice input is parsed like text input
- **Fallback**: Always shows transcribed text before confirming

### How to Use
1. Go to **AI Assistant** tab
2. Click **🎤 Voice** button
3. Speak clearly: "I paid 420 rupees for dinner"
4. Wait for transcription
5. Review text and hit "Send"

### Technical Details
- **API**: Web Speech API (browser native)
- **Browser Support**: Chrome, Edge, Safari (iOS 14.5+)
- **Language**: Auto-set to English (India)
- **Cost**: Free (runs locally)
- **Privacy**: Audio processed by browser, not sent anywhere

### Example
```
🎤 You speak: "paid 250 for taxi"
↓ Transcribed to text
↓ Input field shows: "paid 250 for taxi"
↓ AI parses and adds expense
```

### Troubleshooting
- **"Not supported"**: Use Chrome/Edge/Safari on latest version
- **No transcription**: Speak clearly, with pauses between words
- **Wrong text**: Review before sending, edit as needed

---

## 4. 🧠 OpenAI GPT Integration

### What It Does
Connect to GPT-3.5-turbo for:
- **Smarter responses** about expenses
- **Context awareness** (remembers past messages)
- **Fair split suggestions** using reasoning
- **Advice** on budgeting and spending

### How to Set Up
1. Get an OpenAI API key:
   - Go to https://platform.openai.com/api/keys
   - Create a new API key (free tier available)
2. Go to **AI Assistant** tab
3. Paste key in "OpenAI Configuration" box
4. Click "Set API Key"
5. Now chat with GPT-powered responses!

### Cost
- **Free tier**: $5 credits, ~1000 queries possible
- **Pay-as-you-go**: ~$0.0005 per query after free tier
- **Typical cost**: <$1/month for normal usage

### How It Works
```
User: "Rohan paid 65% of expenses, should Amit pay next?"

GPT Response (with reasoning):
"Based on 8 expenses totaling ₹8,400:
- Rohan: ₹5,460 (65%)
- Amit: ₹2,940 (35%)
Yes, Amit should pay next 1-2 bills to balance."

Local AI (fallback):
"Rohan has paid 65% of expenses this month. 
Amit should consider paying next to balance it out."
```

### Fallback Behavior
- If OpenAI is unavailable/error: Automatically uses local AI
- If API key is invalid: Shows error, falls back to local
- Local AI still works perfectly for common queries

### Privacy
- Chat history sent to OpenAI (needed for context)
- You can configure your own API key
- Use Firebase encryption for sensitive data
- Clear chat history anytime

### Example Queries GPT Excels At
- "Summarize our spending patterns"
- "Should we increase/decrease budget?"
- "Fair way to split X expense among 3 people?"
- "Who should pay next and why?"

---

## 🔗 How These Features Work Together

### Full Workflow Example
```
1. 📸 Take photo of restaurant bill
   ↓ Tesseract.js extracts text
   
2. ✨ Amount: ₹1,200, Category: Food, Shop: Restaurant
   ↓ Auto-fill expense form
   
3. 🎤 (Optional) Confirm with voice: "Sounds good"
   ↓ Web Speech transcribes
   
4. 💬 Chat: "Who should pay next?"
   ↓ GPT analyzes 20+ past expenses
   ↓ Suggests fairest split
   
5. 💾 Chat history saved for next session
```

---

## ⚙️ Technical Architecture

### Services
| Service | Purpose | Storage | Cost |
|---------|---------|---------|------|
| `AIService` | Core ML logic | Memory + localStorage | Free |
| `OCRService` | Image→Text via Tesseract.js | Browser | Free |
| `Web Speech API` | Voice→Text transcription | Browser | Free |
| `OpenAI API` | GPT-powered responses | Optional, paid | ~$0.0005/query |

### Data Flow
```
Client (Browser)
  ├─ `ai-service.js` (categorization, predictions, chat history)
  ├─ `ocr-service.js` (Tesseract.js wrapper)
  ├─ `app.js` (orchestration, voice integration)
  ├─ `localStorage` (chat history, API key)
  │
  └─ [Optional] OpenAI API
      └─ GPT-3.5-turbo (smart chat)
```

---

## 📱 Browser Compatibility

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| Tesseract.js OCR | ✅ | ✅ | ✅ | ✅ |
| Chat History | ✅ | ✅ | ✅ | ✅ |
| Voice Input | ✅ | ⚠️* | ✅ (iOS 14.5+) | ✅ |
| OpenAI API | ✅ | ✅ | ✅ | ✅ |

*Firefox: Limited support, use Chrome/Edge for best voice experience

---

## 🚀 Future Enhancements

### Short-term
- [ ] Store AI insights in Firestore (cross-device sync)
- [ ] Image crop/rotate before OCR
- [ ] Multi-language support (Hindi, Spanish, etc.)
- [ ] Voice commands ("Add expense", "Show balance")

### Long-term
- [ ] Custom LLM fine-tuning on expense patterns
- [ ] Real-time expense fraud detection
- [ ] Predictive budgeting (ML model)
- [ ] Group-based spending recommendations
- [ ] Mobile app with camera integration

---

## 🔐 Privacy & Security

### Data Handling
- **Chat history**: Stored in browser localStorage (not synced)
- **OpenAI requests**: Include expense summary + chat context
- **API key**: Stored in localStorage, never sent to our servers
- **Tesseract.js**: 100% local, no external calls
- **Voice input**: Processed by browser, not recorded

### Best Practices
1. **API Key**: Use a separate/limited API key, monitor usage
2. **Chat History**: Clear if sharing device
3. **Sensitive Info**: Don't include real names in expense notes
4. **Firebase**: Encrypt data before syncing to cloud

---

## 🆘 Troubleshooting

### "Tesseract not ready" when scanning
- **Cause**: Tesseract.js still loading
- **Fix**: Wait a moment, try again. Check network tab in DevTools.

### Chat history not persisting
- **Cause**: Private/Incognito mode disables localStorage
- **Fix**: Use normal browsing mode

### Voice input shows gibberish
- **Cause**: Background noise, unclear speech
- **Fix**: Find quiet place, speak slowly, say "Clear" before expense

### OpenAI returning errors
- **Cause**: Invalid API key, quota exceeded, network issue
- **Fix**: Check key at openai.com, ensure billing enabled, fall back to local AI

### OCR extracts wrong amount
- **Cause**: Poor image quality, blurry text
- **Fix**: Retake photo, ensure good lighting, try text paste instead

---

## 📞 Support & Resources

### External Links
- **Tesseract.js**: https://github.com/naptha/tesseract.js
- **Web Speech API**: https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API
- **OpenAI Docs**: https://platform.openai.com/docs
- **SplitNest Repo**: See SETUP_JOURNEY.md for Firebase config

### Common Questions

**Q: Do I need OpenAI for the app to work?**
A: No! Local AI works for all features. OpenAI is optional for smarter responses.

**Q: Is my data sent to third parties?**
A: Only OpenAI API (if enabled) and optional Firebase. Tesseract & voice stay local.

**Q: Can I use my own LLM instead of OpenAI?**
A: Yes! Modify `getSmartResponse()` in `ai-service.js` to call your API.

**Q: How accurate is OCR?**
A: ~85-95% for clear, modern bills. Falls back to manual text entry if needed.

**Q: How long is chat history kept?**
A: Until you clear it manually. Last 50 messages shown in assistant.

---

## 🎓 Example: Complete Expense Flow

```
=== Day 1: Lunch Outing ===
💬 You: "I paid 450 for biryani and chai"
🤖 AI: ✅ Added: biryani and chai (₹450), Category: Food

=== Day 3: Groceries ===
📸 You: [Take photo of grocery receipt]
🔍 Tesseract extracts: "₹850 Dmart Groceries"
✨ Amount: 850, Shop: Dmart, Category: Groceries
🎤 Confirm with voice: "Looks good"

=== Week End: Settlement ===
💬 You: "How much do I owe Rohan?"
🧠 ChatGPT (with full context): 
   "Based on 15 shared expenses totaling ₹6,200:
    You spent ₹2,100, Rohan spent ₹4,100.
    You owe Rohan ₹1,000 to settle up fairly."

💬 You: "Who should pay next?"
🧠 ChatGPT: "You've paid 25% of expenses. 
             Rohan should pay next 3 bills to balance."
```

---

**Happy Expense Tracking! 🎉**
For questions or issues, check browser console and Firebase logs.
