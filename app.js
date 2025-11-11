/**
 * Main Application Logic
 * Integrates Firebase, Database Service, Sync Manager, and UI
 */

let dbService;
let syncManager;
let authService;
let aiService;
let ocrService;
let currentUser = null;
let currentUserId = null;
let currentUserName = null;
let currentRoomId = null;
let currentRoomCode = null;
let roommates = [];
let expenses = [];
let unsubscribers = [];
let allRooms = {}; // Store rooms by code for joining
let scannedReceiptData = {}; // Store scanned receipt temporarily
let voiceRecognition = null; // Web Speech API instance

// ==================== AUTH FUNCTIONS ====================

function switchAuthTab(tab) {
    document.getElementById('loginTab').style.display = 'none';
    document.getElementById('registerTab').style.display = 'none';
    document.querySelectorAll('#authScreen .tab').forEach(btn => btn.classList.remove('active'));
    
    if (tab === 'login') {
        document.getElementById('loginTab').style.display = 'block';
        document.querySelectorAll('#authScreen .tab')[0].classList.add('active');
    } else {
        document.getElementById('registerTab').style.display = 'block';
        document.querySelectorAll('#authScreen .tab')[1].classList.add('active');
    }
}

function showAuthMessage(msg, isError = false) {
    const msgDiv = document.getElementById('authMessage');
    msgDiv.style.display = 'block';
    msgDiv.style.color = isError ? '#dc3545' : '#28a745';
    msgDiv.innerHTML = `<p style="text-align: center;">${msg}</p>`;
}

function registerUser() {
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirm = document.getElementById('registerConfirm').value;

    if (!name || !email || !password || !confirm) {
        showAuthMessage('❌ Please fill in all fields', true);
        return;
    }

    if (password.length < 6) {
        showAuthMessage('❌ Password must be at least 6 characters', true);
        return;
    }

    if (password !== confirm) {
        showAuthMessage('❌ Passwords do not match', true);
        return;
    }

    // Store user in localStorage (demo mode)
    const userId = 'user-' + Date.now();
    const userData = { id: userId, name: name, email: email, password: password };
    
    // Check if email already exists
    const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
    if (existingUsers.some(u => u.email === email)) {
        showAuthMessage('❌ Email already registered', true);
        return;
    }

    existingUsers.push(userData);
    localStorage.setItem('users', JSON.stringify(existingUsers));

    showAuthMessage('✅ Account created! Please login now.');
    setTimeout(() => {
        document.getElementById('registerName').value = '';
        document.getElementById('registerEmail').value = '';
        document.getElementById('registerPassword').value = '';
        document.getElementById('registerConfirm').value = '';
        switchAuthTab('login');
    }, 1500);
}

function loginUser() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        showAuthMessage('❌ Please enter email and password', true);
        return;
    }

    // Check credentials in localStorage (demo mode)
    const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const user = existingUsers.find(u => u.email === email && u.password === password);

    if (!user) {
        showAuthMessage('❌ Invalid email or password', true);
        return;
    }

    // Login successful
    currentUser = user;
    currentUserId = user.id;
    currentUserName = user.name;

    // Save login session
    localStorage.setItem('current_user_id', user.id);
    localStorage.setItem('current_user_name', user.name);
    localStorage.setItem('current_user_email', user.email);

    showAuthMessage('✅ Login successful! Loading your rooms...');
    
    setTimeout(() => {
        // Hide auth screen, show setup screen
        document.getElementById('authScreen').classList.remove('active');
        document.querySelectorAll('.setup-screen')[1]?.classList.add('active'); // Second setup-screen
        
        // Load user's rooms
        loadUserRooms();
    }, 1000);
}

function loadUserRooms() {
    // Load all rooms owned by current user from localStorage
    const allRoomsData = JSON.parse(localStorage.getItem('all_rooms') || '{}');
    const userRooms = Object.values(allRoomsData).filter(room => room.creator_id === currentUserId);
    
    if (userRooms.length > 0) {
        // If user has exactly 1 room, auto-load it
        if (userRooms.length === 1) {
            const room = userRooms[0];
            currentRoomId = room.room_id;
            currentRoomCode = room.room_code;
            roommates = room.members || [];
            loadRoomExpenses();
            showMainApp();
        }
        // If multiple rooms, user can choose to create new or join another
    }
}

function logoutFromSetup() {
    if (confirm('Logout from SplitNest?')) {
        // Clear login session
        localStorage.removeItem('current_user_id');
        localStorage.removeItem('current_user_name');
        localStorage.removeItem('current_user_email');
        
        currentUser = null;
        currentUserId = null;
        currentUserName = null;

        // Return to auth screen
        document.getElementById('authScreen').classList.add('active');
        document.querySelectorAll('.setup-screen')[1]?.classList.remove('active');
        
        // Clear auth form
        document.getElementById('loginEmail').value = '';
        document.getElementById('loginPassword').value = '';
        document.getElementById('authMessage').style.display = 'none';
        
        showAuthMessage('✅ Logged out successfully');
    }
}

// ==================== INITIALIZATION ====================

window.addEventListener('DOMContentLoaded', async () => {
    console.log('App initializing...');
    
    // Check if user is already logged in
    const savedUserId = localStorage.getItem('current_user_id');
    const savedUserName = localStorage.getItem('current_user_name');
    const savedRoomCode = localStorage.getItem('current_room_code');
    
    if (savedUserId && savedUserName) {
        // User is logged in
        currentUserId = savedUserId;
        currentUserName = savedUserName;
        currentRoomCode = savedRoomCode;
        
        if (currentRoomCode) {
            // User was in a room, restore it
            loadRoomExpenses();
            showMainApp();
        } else {
            // User is logged in but not in a room, show setup
            document.getElementById('authScreen').classList.remove('active');
            document.querySelectorAll('.setup-screen')[1]?.classList.add('active');
        }
    }
    
    // Initialize AI service
    try {
        aiService = new AIService();
        
        // Restore saved OpenAI key if available
        const savedOpenAIKey = localStorage.getItem('openai_api_key');
        if (savedOpenAIKey) {
            aiService.setOpenAIKey(savedOpenAIKey);
            const keyInput = document.getElementById('openaiApiKey');
            if (keyInput) keyInput.value = savedOpenAIKey.substring(0, 20) + '...';
        }
        
        console.log('AI service initialized');
    } catch (error) {
        console.warn('AI service not available:', error);
    }

    // Initialize OCR service
    try {
        ocrService = new OCRService();
        console.log('OCR service initialized');
    } catch (error) {
        console.warn('OCR service not available:', error);
    }

    // Initialize Web Speech API
    try {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            voiceRecognition = new SpeechRecognition();
            voiceRecognition.continuous = false;
            voiceRecognition.interimResults = true;
            voiceRecognition.lang = 'en-IN'; // Indian English
            console.log('✅ Voice input available');
        }
    } catch (error) {
        console.warn('Voice input not available:', error);
    }
    
    // Initialize services even if Firebase isn't available
    try {
        // Check if Firebase is available
        if (typeof firebase === 'undefined' || !firebase.apps.length) {
            console.warn('Firebase not loaded. App will work in demo mode without cloud sync.');
            // Create minimal stubs so code doesn't crash
            window.firebaseDB = null;
            window.firebaseAuth = null;
        } else {
            // Firebase is available, use it
            dbService = new DatabaseService(window.firebaseDB);
            syncManager = new SyncManager(window.firebaseDB);
            authService = new AuthService(window.firebaseAuth);

            // Monitor connection status
            syncManager.monitorConnection(updateConnectionStatus);

            // Load sync queue and try to sync
            syncManager.loadSyncQueue();
            syncManager.syncQueuedOperations();

            // Check auth state
            authService.onAuthStateChanged(user => {
                if (user) {
                    currentUser = user;
                    console.log('User logged in:', user.uid);
                    loadUserData();
                } else {
                    console.log('No user logged in');
                }
            });
        }
    } catch (error) {
        console.warn('Error initializing Firebase services:', error);
        window.firebaseDB = null;
        window.firebaseAuth = null;
    }

    // Set today's date as default
    try {
        const dateInput = document.getElementById('expenseDate');
        if (dateInput) {
            dateInput.valueAsDate = new Date();
        }
    } catch (error) {
        console.warn('Could not set default date:', error);
    }
});

// ==================== CONNECTION STATUS ====================

function updateConnectionStatus(isOnline) {
    const statusEl = document.getElementById('connectionStatus');
    if (!statusEl) return; // Element doesn't exist anymore
    if (isOnline) {
        statusEl.classList.add('online');
        statusEl.classList.remove('offline');
        statusEl.innerHTML = '<span class="loading-spinner"></span> Online';
    } else {
        statusEl.classList.remove('online');
        statusEl.classList.add('offline');
        statusEl.innerHTML = '⚠️ Offline Mode';
    }
}

function loadRoomExpenses() {
    // Load expenses for current room from localStorage
    const roomKey = 'room_' + currentRoomCode;
    const room = JSON.parse(localStorage.getItem(roomKey) || '{}');
    expenses = room.expenses || [];
    roommates = room.members || [];
}

function showMainApp() {
    // Hide setup, show main app
    document.querySelectorAll('.setup-screen').forEach(s => s.classList.remove('active'));
    document.querySelector('.main-app').classList.add('active');
    
    // Load and display room data
    updateDashboard();
    updateSettlement();
}

// ==================== SETUP & AUTHENTICATION ====================

async function startApp() {
    const userName = document.getElementById('userName').value.trim();
    const roomName = document.getElementById('roomName').value.trim();

    if (!userName || !roomName) {
        alert('Please fill in all fields!');
        return;
    }

    // Use logged-in user's info
    const userId = currentUserId;
    const email = currentUserName;

    try {
        // Add current user to roommates
        const allRoommates = [
            { id: userId, name: userName },
            ...roommates
        ];

        // Create room (with error handling for demo mode)
        let room = null;
        try {
            if (dbService && dbService.db) {
                room = await dbService.createRoom(roomName, allRoommates, userId);
            }
        } catch (err) {
            console.warn('Firebase not available - using demo mode', err);
        }

        // If Firebase failed, create room in demo mode
        if (!room) {
            const roomCode = generateRoomCode();
            room = {
                room_id: 'demo-room-' + Date.now(),
                room_code: roomCode,
                room_name: roomName,
                members: allRoommates,
                creator_id: userId,
                created_by: userId,
                status: 'active',
                expenses: []
            };
            currentRoomCode = roomCode;
            
            // Store room in browser storage (globally and locally)
            localStorage.setItem('room_' + roomCode, JSON.stringify(room));
            
            // Also store in all_rooms for user's room list
            const allRoomsData = JSON.parse(localStorage.getItem('all_rooms') || '{}');
            allRoomsData[roomCode] = room;
            localStorage.setItem('all_rooms', JSON.stringify(allRoomsData));
            
            localStorage.setItem('current_room_code', roomCode);
            localStorage.setItem('current_user_id', userId);
        } else {
            // Firebase mode - still generate code for sharing
            const roomCode = generateRoomCode();
            room.room_code = roomCode;
            currentRoomCode = roomCode;
        }

        currentRoomId = room.room_id;
        roommates = room.members || [];
        expenses = room.expenses || [];
        
        displayRoom(room);

        // Switch to main app
        document.querySelectorAll('.setup-screen').forEach(s => s.classList.remove('active'));
        document.querySelector('.main-app').classList.add('active');

        // Show room code to creator
        setTimeout(() => {
            alert(`🎉 Room Created!\n\nShare this code with roommates:\n\n📍 Room Code: ${currentRoomCode}\n\nThey can join using the "Join Room" option.`);
        }, 500);

        // Initialize real-time sync (will work even without Firebase)
        initializeSync();
        updateDashboard();
    } catch (error) {
        console.error('Error starting app:', error);
        alert('Error: ' + error.message);
    }
}

function addRoommate() {
    const input = document.getElementById('roommateName');
    const name = input ? input.value.trim() : '';
    if (name) {
        roommates.push({ name, id: 'roommate-' + Date.now() });
        if (input) input.value = '';
        if (typeof updateRoommatesList === 'function') updateRoommatesList();
    }
}

function updateRoommatesList() {
    const container = document.getElementById('roommatesList');
    if (!container) return;
    container.innerHTML = roommates.map(r => `
        <div class="roommate-card">
            <div class="roommate-avatar">${r.name.charAt(0).toUpperCase()}</div>
            <div style="font-weight: 600;">${r.name}</div>
        </div>
    `).join('');
}

// ==================== SETUP TAB SWITCHING ====================

function switchSetupTab(tab) {
    // Hide all setup tabs
    document.getElementById('createTab').style.display = 'none';
    document.getElementById('joinTab').style.display = 'none';
    
    // Remove active class from all buttons
    document.querySelectorAll('.tabs .tab').forEach(btn => btn.classList.remove('active'));
    
    // Show selected tab
    if (tab === 'create') {
        document.getElementById('createTab').style.display = 'block';
        document.querySelectorAll('.tabs .tab')[0].classList.add('active');
    } else if (tab === 'join') {
        document.getElementById('joinTab').style.display = 'block';
        document.querySelectorAll('.tabs .tab')[1].classList.add('active');
    }
}

// ==================== ROOM CODE GENERATION ====================

function generateRoomCode() {
    // Generate a simple 6-character code
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

// ==================== JOIN ROOM ====================

async function joinRoom() {
    const name = document.getElementById('joinUserName').value.trim();
    const email = document.getElementById('joinUserEmail').value.trim();
    const roomCode = document.getElementById('roomCode').value.trim().toUpperCase();
    const messageDiv = document.getElementById('joinMessage');

    if (!name || !email || !roomCode) {
        messageDiv.style.display = 'block';
        messageDiv.innerHTML = '<p style="color: #dc3545; text-align: center;">❌ Please fill in all fields</p>';
        return;
    }

    if (roomCode.length !== 6) {
        messageDiv.style.display = 'block';
        messageDiv.innerHTML = '<p style="color: #dc3545; text-align: center;">❌ Room code must be 6 characters</p>';
        return;
    }

    try {
        const userId = 'user-' + Date.now();

        // Look up existing room in localStorage
        const stored = localStorage.getItem('room_' + roomCode);
        if (!stored) {
            messageDiv.style.display = 'block';
            messageDiv.innerHTML = '<p style="color: #dc3545; text-align: center;">❌ Room not found. Please check the code with the room creator.</p>';
            return;
        }

        const room = JSON.parse(stored);

        // Add user to members if not already present
        const exists = (room.members || []).some(m => (m.email && m.email.toLowerCase()) === email.toLowerCase() || m.name === name);
        if (!exists) {
            const newMember = { id: userId, name: name, email: email };
            room.members = room.members || [];
            room.members.push(newMember);
            // Persist updated room
            localStorage.setItem('room_' + roomCode, JSON.stringify(room));
        }

        currentRoomId = room.room_id || 'room-' + roomCode;
        currentRoomCode = roomCode;
        roommates = room.members || [];

        localStorage.setItem('current_room_code', roomCode);
        localStorage.setItem('current_user_id', userId);

        messageDiv.style.display = 'block';
        messageDiv.innerHTML = '<p style="color: #28a745; text-align: center;">✅ Joined room successfully!</p>';

        // Switch to main app after a short delay
        setTimeout(() => {
            displayRoom(room);
            document.querySelector('.setup-screen').classList.remove('active');
            document.querySelector('.main-app').classList.add('active');
            updateDashboard();
        }, 500);

    } catch (error) {
        console.error('Error joining room:', error);
        messageDiv.style.display = 'block';
        messageDiv.innerHTML = '<p style="color: #dc3545; text-align: center;">❌ Error: ' + error.message + '</p>';
    }
}

// ==================== REAL-TIME SYNC ====================

function initializeSync() {
    if (!currentRoomId) return;

    // Only initialize sync if Firebase is available
    if (!syncManager || !syncManager.db) {
        console.warn('Firebase not available - running in demo mode without real-time sync');
        return;
    }

    // Clean up old listeners
    unsubscribers.forEach(unsub => unsub());
    unsubscribers = [];

    try {
        // Initialize sync
        syncManager.initializeRoomSync(currentRoomId, (type, data) => {
            console.log('Sync update:', type, data);

            switch (type) {
                case 'room':
                    displayRoom(data);
                    break;
                case 'expenses':
                    expenses = data;
                    updateDashboard();
                    break;
                case 'settlements':
                    updateDashboard();
                    break;
            }
        });
    } catch (error) {
        console.warn('Could not initialize sync:', error.message);
        // Continue without sync
    }
}

function loadUserData() {
    // Load user's rooms from Firestore
    // This is a placeholder - implement based on your needs
    console.log('Loading user data for:', currentUser.uid);
}

// ==================== ROOM DISPLAY ====================

function displayRoom(room) {
    document.getElementById('roomTitle').textContent = room.room_name;
    roommates = room.members || [];
    updatePaidByDropdown();
}

function updatePaidByDropdown() {
    const select = document.getElementById('expensePaidBy');
    select.innerHTML = roommates.map(r => 
        `<option value="${r.user_id || r.id}">${r.name}</option>`
    ).join('');
}

// ==================== EXPENSE OPERATIONS ====================

function openExpenseModal() {
    document.getElementById('expenseDate').valueAsDate = new Date();
    document.getElementById('expenseModal').classList.add('active');
}

function closeExpenseModal() {
    document.getElementById('expenseModal').classList.remove('active');
}

async function addExpense() {
    const title = document.getElementById('expenseTitle').value.trim();
    const amount = parseFloat(document.getElementById('expenseAmount').value);
    const category = document.getElementById('expenseCategory').value;
    const paidBy = document.getElementById('expensePaidBy').value;
    const date = document.getElementById('expenseDate').value;
    const notes = document.getElementById('expenseNotes').value.trim();

    if (!title || !amount || amount <= 0) {
        alert('Please enter valid title and amount!');
        return;
    }

    if (!currentRoomId) {
        alert('No room selected');
        return;
    }

    const expense = {
        title,
        amount,
        category,
        paidBy,
        date,
        notes
    };

    try {
        // Try to add to Firestore if available
        if (dbService && dbService.db) {
            const result = await dbService.addExpense(currentRoomId, expense);
            if (result) {
                clearExpenseForm();
                closeExpenseModal();
                return;
            }
        }

        // Demo mode - add to local array
        const expenseObj = {
            expense_id: 'demo-expense-' + Date.now(),
            room_id: currentRoomId,
            user_id: paidBy,
            title,
            amount,
            category,
            date: new Date(date),
            notes,
            created_at: new Date()
        };

        expenses.push(expenseObj);
        
        // Save to localStorage
        if (currentRoomCode) {
            const roomKey = 'room_' + currentRoomCode;
            const room = JSON.parse(localStorage.getItem(roomKey) || '{}');
            room.expenses = expenses;
            room.members = roommates;
            localStorage.setItem(roomKey, JSON.stringify(room));
        }
        
        console.log('Expense added in demo mode:', expenseObj);
        
        clearExpenseForm();
        closeExpenseModal();
        updateDashboard();
        
        alert('✅ Expense saved!');
    } catch (error) {
        console.error('Error adding expense:', error);
        // Try demo mode fallback
        const expenseObj = {
            expense_id: 'demo-expense-' + Date.now(),
            room_id: currentRoomId,
            user_id: paidBy,
            title,
            amount,
            category,
            date: new Date(date),
            notes,
            created_at: new Date()
        };

        expenses.push(expenseObj);
        clearExpenseForm();
        closeExpenseModal();
        updateDashboard();
    }
}

function clearExpenseForm() {
    document.getElementById('expenseTitle').value = '';
    document.getElementById('expenseAmount').value = '';
    document.getElementById('expenseNotes').value = '';
}

// ==================== DASHBOARD & DISPLAY ====================

function updateDashboard() {
    updateBalanceSummary();
    updateRecentExpenses();
    updateAllExpenses();
    updateSettlement();
}

function updateBalanceSummary() {
    const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const perPerson = roommates.length > 0 ? totalExpenses / roommates.length : 0;

    const container = document.getElementById('balanceSummary');
    container.innerHTML = `
        <div class="balance-card">
            <h3>Total Expenses</h3>
            <div class="amount">₹${totalExpenses.toFixed(2)}</div>
        </div>
        <div class="balance-card">
            <h3>Per Person</h3>
            <div class="amount">₹${perPerson.toFixed(2)}</div>
        </div>
        <div class="balance-card">
            <h3>Transactions</h3>
            <div class="amount">${expenses.length}</div>
        </div>
    `;
}

function updateRecentExpenses() {
    const recent = [...expenses].reverse().slice(0, 5);
    const container = document.getElementById('recentExpenses');
    
    if (recent.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 20px;">No expenses yet. Add your first expense!</p>';
        return;
    }

    container.innerHTML = recent.map(e => {
        const payer = roommates.find(r => r.user_id === e.user_id || r.id === e.user_id);
        const payerName = payer?.name || 'Unknown';
        const expenseDate = e.date?.toDate?.() || new Date(e.date);
        return `
            <div class="expense-item">
                <div class="expense-info">
                    <div class="expense-title">
                        ${e.title}
                        <span class="category-badge category-${e.category}">${e.category}</span>
                    </div>
                    <div class="expense-details">
                        Paid by ${payerName} • ${expenseDate.toLocaleDateString()}
                    </div>
                </div>
                <div class="expense-amount">₹${e.amount.toFixed(2)}</div>
            </div>
        `;
    }).join('');
}

function updateAllExpenses() {
    const container = document.getElementById('allExpenses');
    
    if (expenses.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 20px;">No expenses yet.</p>';
        return;
    }

    const sorted = [...expenses].reverse();
    container.innerHTML = sorted.map(e => {
        const payer = roommates.find(r => r.user_id === e.user_id || r.id === e.user_id);
        const payerName = payer?.name || 'Unknown';
        const expenseDate = e.date?.toDate?.() || new Date(e.date);
        return `
            <div class="expense-item">
                <div class="expense-info">
                    <div class="expense-title">
                        ${e.title}
                        <span class="category-badge category-${e.category}">${e.category}</span>
                    </div>
                    <div class="expense-details">
                        Paid by ${payerName} • ${expenseDate.toLocaleDateString()}
                        ${e.notes ? `<br><em>${e.notes}</em>` : ''}
                    </div>
                </div>
                <div class="expense-amount">₹${e.amount.toFixed(2)}</div>
            </div>
        `;
    }).join('');
}

function updateSettlement() {
    if (!currentRoomId) return;

    // Demo mode fallback
    if (!dbService || !dbService.db) {
        const container = document.getElementById('settlementDetails');
        const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
        
        if (totalExpenses === 0) {
            container.innerHTML = '<p style="text-align: center; color: #6c757d;">No settlements needed yet.</p>';
            return;
        }

        // Calculate fair share for each person
        const fairShare = totalExpenses / roommates.length;
        
        // Calculate who paid how much
        const paid = {};
        roommates.forEach(rm => {
            paid[rm.id] = expenses
                .filter(e => e.user_id === rm.id)
                .reduce((sum, e) => sum + (e.amount || 0), 0);
        });
        
        // Calculate settlements (who owes whom)
        const settlements = [];
        const balances = {};
        
        roommates.forEach(rm => {
            balances[rm.id] = {
                name: rm.name,
                balance: (paid[rm.id] || 0) - fairShare // positive = owed to them, negative = they owe
            };
        });
        
        // Match debtors with creditors
        const debtors = Object.entries(balances).filter(([_, b]) => b.balance < 0);
        const creditors = Object.entries(balances).filter(([_, b]) => b.balance > 0);
        
        debtors.forEach(([debtorId, debtor]) => {
            let remaining = Math.abs(debtor.balance);
            
            for (let [creditorId, creditor] of creditors) {
                if (remaining <= 0.01) break; // Account for floating point
                
                const amount = Math.min(remaining, creditor.balance);
                if (amount > 0.01) {
                    settlements.push({
                        from: debtor.name,
                        to: creditor.name,
                        amount: amount
                    });
                    creditor.balance -= amount;
                    remaining -= amount;
                }
            }
        });
        
        // Display settlements
        let html = '';
        if (settlements.length === 0) {
            html = '<p style="text-align: center; color: #28a745;">✓ Everyone is settled up!</p>';
        } else {
            settlements.forEach(settlement => {
                html += `
                    <div class="settlement-item" style="color: #dc3545; margin-bottom: 10px;">
                        💸 <strong>${settlement.from}</strong> owes 
                        <strong>₹${settlement.amount.toFixed(2)}</strong> to 
                        <strong>${settlement.to}</strong>
                    </div>
                `;
            });
        }
        container.innerHTML = html;
        return;
    }

    // Firebase mode
    try {
        dbService.calculateSettlements(currentRoomId, new Date()).then(settlements => {
            const container = document.getElementById('settlementDetails');
            
            const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);

            if (totalExpenses === 0) {
                container.innerHTML = '<p style="text-align: center; color: #6c757d;">No settlements needed yet.</p>';
                return;
            }

            if (settlements.length === 0) {
                container.innerHTML = '<p style="text-align: center; color: #28a745;">✓ Everyone is settled up!</p>';
                return;
            }

            let html = '';
            settlements.forEach(settlement => {
                html += `
                    <div class="settlement-item" style="color: #dc3545; margin-bottom: 10px;">
                        💸 <strong>${settlement.from.name}</strong> pays 
                        <strong>₹${settlement.amount.toFixed(2)}</strong> to 
                        <strong>${settlement.to.name}</strong>
                    </div>
                `;
            });

            container.innerHTML = html || '<p style="text-align: center; color: #28a745;">✓ Everyone is settled up!</p>';
        }).catch(error => {
            console.error('Error calculating settlements:', error);
            document.getElementById('settlementDetails').innerHTML = '<p style="color: #dc3545;">Error calculating settlements</p>';
        });
    } catch (error) {
        console.error('Error in updateSettlement:', error);
    }
}

// ==================== SETTLE UP & MONTHLY ARCHIVING ====================

async function settleUp() {
    if (!currentRoomId) {
        alert('No room selected');
        return;
    }

    // Check if Firebase is available
    if (!dbService || !dbService.db) {
        // Demo mode - just clear expenses
        if (confirm('Mark all expenses as settled? This will clear them.')) {
            expenses = [];
            updateDashboard();
            alert('✓ Expenses cleared! Starting fresh.');
        }
        return;
    }

    if (confirm('Mark all expenses as settled? This will archive the current month.')) {
        try {
            const currentMonth = new Date();
            
            // Calculate and save settlements
            const settlements = await dbService.calculateSettlements(currentRoomId, currentMonth);
            if (settlements.length > 0) {
                await dbService.saveSettlements(currentRoomId, currentMonth, settlements);
            }

            // Archive the month
            await dbService.archiveMonth(currentRoomId, currentMonth);

            // Reset monthly data
            const success = await dbService.resetMonthlyData(currentRoomId);
            
            if (success) {
                expenses = [];
                updateDashboard();
                alert('✓ Month archived successfully! Starting fresh.');
            } else {
                alert('Error resetting data');
            }
        } catch (error) {
            console.error('Error settling up:', error);
            alert('Error: ' + error.message);
        }
    }
}

async function manualArchive() {
    if (!currentRoomId) {
        alert('No room selected');
        return;
    }

    // Check if Firebase is available
    if (!window.firebase || !window.firebase.apps || !window.firebase.apps.length) {
        alert('Archive requires Firebase setup. Please set up the emulator first.');
        return;
    }

    // Call Cloud Function for manual archive
    try {
        const functions = firebase.functions();
        const manualArchiveFunc = functions.httpsCallable('manualArchiveAndReset');
        
        const result = await manualArchiveFunc({ roomId: currentRoomId });
        console.log('Archive result:', result.data);
        alert('✓ Archive completed!\n' + JSON.stringify(result.data));
        
        // Reload history
        updateArchiveHistory();
    } catch (error) {
        console.error('Error in manual archive:', error);
        alert('Error: ' + error.message);
    }
}

async function updateArchiveHistory() {
    const container = document.getElementById('archiveHistory');
    
    // Check if Firebase is available
    if (!dbService || !dbService.db) {
        container.innerHTML = '<p style="text-align: center; color: #6c757d;">Archive history requires Firebase setup.</p>';
        return;
    }

    try {
        const archives = await dbService.db.collection('archives')
            .where('room_id', '==', currentRoomId)
            .orderBy('archived_at', 'desc')
            .limit(12)
            .get();

        if (archives.empty) {
            container.innerHTML = '<p style="text-align: center; color: #6c757d;">No archived months yet.</p>';
            return;
        }

        let html = '';
        archives.docs.forEach(doc => {
            const archive = doc.data();
            const archiveDate = archive.archived_at?.toDate?.() || new Date(archive.archived_at);
            const monthStr = archive.month_string || 
                new Date(archive.year, archive.month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            
            html += `
                <div class="archive-summary">
                    <h3>📅 ${monthStr}</h3>
                    <div class="archive-item">📊 ${archive.total_expenses} transactions</div>
                    <div class="archive-item">💰 Total: ₹${(archive.total_amount || 0).toFixed(2)}</div>
                    <div class="archive-item">🔄 ${archive.settlements_count || 0} settlements</div>
                    <div class="archive-item" style="font-size: 0.8em; color: rgba(255,255,255,0.7);">
                        Archived: ${archiveDate.toLocaleDateString()}
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    } catch (error) {
        console.error('Error loading archives:', error);
        container.innerHTML = '<p style="color: #dc3545;">Error loading history</p>';
    }
}

// ==================== TAB NAVIGATION ====================

function switchTab(tab) {
    // Remove active classes from tabs and tab contents
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));

    // If a button element was passed (this), use it to set active state; otherwise try to find one
    // Accepts optional second parameter: the button element that triggered the call
    const btn = arguments[1] || document.querySelector(`.tab[onclick*="switchTab('${tab}')"]`);
    if (btn) btn.classList.add('active');

    const tabContent = document.getElementById(tab + 'Tab');
    if (tabContent) {
        tabContent.classList.add('active');

        // Load history when switching to history tab
        if (tab === 'history') {
            updateArchiveHistory();
        }

        // Load profile tab when opened
        if (tab === 'profile') {
            try {
                loadProfile();
            } catch (err) {
                console.warn('Could not load profile:', err);
            }
        }

        // Load insights when switching to insights tab
        if (tab === 'insights') {
            try {
                loadInsights();
            } catch (err) {
                console.warn('Could not load insights:', err);
            }
        }

        // Initialize chat when switching to assistant tab
        if (tab === 'assistant') {
            try {
                initializeChat();
            } catch (err) {
                console.warn('Could not initialize chat:', err);
            }
        }
    }

    // ==================== PROFILE / SETTINGS ====================

    function loadProfile() {
        // Fill profile fields from current state or localStorage
        const nameEl = document.getElementById('profileName');
        const emailEl = document.getElementById('profileEmail');
        const userIdEl = document.getElementById('profileUserId');
        const roomCodeEl = document.getElementById('profileRoomCode');
        const membersListEl = document.getElementById('profileMembersList');
        const notifyToggle = document.getElementById('notificationsToggle');

        const storedUserId = localStorage.getItem('current_user_id');
        let user = null;
        if (storedUserId) {
            // try to find user in roommates
            user = roommates.find(r => r.id === storedUserId || r.user_id === storedUserId) || null;
        }

        nameEl.textContent = user?.name || (currentUser && currentUser.displayName) || '—';
        emailEl.textContent = user?.email || (currentUser && currentUser.email) || '—';
        userIdEl.textContent = storedUserId || (currentUser && currentUser.uid) || '—';
        roomCodeEl.textContent = currentRoomCode || localStorage.getItem('current_room_code') || '—';

        // Members
        membersListEl.innerHTML = '';
        (roommates || []).forEach(m => {
            const div = document.createElement('div');
            div.className = 'roommate-card';
            div.style.background = '#f8f9fa';
            div.style.color = '#333';
            div.innerHTML = `<div style="font-weight:700;">${m.name}</div><div style="font-size:0.85em; color:#6c757d;">${m.email || ''}</div>`;
            membersListEl.appendChild(div);
        });

        // Notifications
        const n = localStorage.getItem('notify_enabled');
        if (notifyToggle) notifyToggle.checked = n === '1';

        // Clear update form
        const updName = document.getElementById('updateDisplayName');
        const updEmail = document.getElementById('updateEmail');
        if (updName) updName.value = user?.name || '';
        if (updEmail) updEmail.value = user?.email || '';

        const msg = document.getElementById('profileMessage');
        if (msg) {
            msg.style.display = 'none';
            msg.innerHTML = '';
        }
    }

    function logoutUser() {
        (async () => {
            // Cloud sign-out if available
            if (authService && typeof authService.logoutUser === 'function') {
                try {
                    const res = await authService.logoutUser();
                    if (!res || res.success === false) {
                        console.warn('Auth logout returned failure', res);
                    }
                } catch (err) {
                    console.warn('Error signing out via authService:', err);
                }
            }

            // Clear local demo session data but keep room data so another user can join
            localStorage.removeItem('current_user_id');
            currentUser = null;

            // Show setup screen so someone else can sign in or join
            document.querySelector('.main-app').classList.remove('active');
            document.querySelector('.setup-screen').classList.add('active');
            switchSetupTab('create');

            alert('Logged out. You can now sign in as a different user.');
        })();
    }

    function leaveRoom() {
        if (!currentRoomCode) {
            alert('No room selected');
            return;
        }

        if (!confirm('Are you sure you want to leave this room? You will be removed from the member list.')) return;

        (async () => {
            try {
                const stored = localStorage.getItem('room_' + currentRoomCode);
                if (!stored) {
                    // Try cloud path if currentRoomId exists
                    if (dbService && dbService.db && currentRoomId) {
                        const room = await dbService.getRoom(currentRoomId);
                        if (!room) { alert('Room not found.'); return; }
                        const userId = localStorage.getItem('current_user_id');
                        room.members = (room.members || []).filter(m => (m.user_id || m.id) !== userId);
                        const ok = await dbService.updateRoom(currentRoomId, { members: room.members });
                        if (!ok) console.warn('Could not update room members in cloud');
                    } else {
                        alert('Room not found locally.');
                        return;
                    }
                } else {
                    const room = JSON.parse(stored);
                    const userId = localStorage.getItem('current_user_id');
                    if (!userId) {
                        alert('No local user found.');
                        return;
                    }

                    room.members = (room.members || []).filter(m => (m.id || m.user_id) !== userId);
                    // Persist
                    localStorage.setItem('room_' + currentRoomCode, JSON.stringify(room));

                    // Also update cloud if available
                    if (dbService && dbService.db && currentRoomId) {
                        try {
                            await dbService.updateRoom(currentRoomId, { members: room.members });
                        } catch (err) {
                            console.warn('Failed to update room in cloud on leaveRoom:', err);
                        }
                    }
                }

                // Clear session
                localStorage.removeItem('current_user_id');
                localStorage.removeItem('current_room_code');
                currentRoomCode = null;
                currentRoomId = null;
                roommates = [];
                expenses = [];

                // Switch to setup
                document.querySelector('.main-app').classList.remove('active');
                document.querySelector('.setup-screen').classList.add('active');
                switchSetupTab('create');

                alert('You have left the room.');
            } catch (error) {
                console.error('Error leaving room:', error);
                alert('Error leaving room: ' + error.message);
            }
        })();
    }

    function exportData() {
        (async () => {
            try {
                const roomCode = currentRoomCode || localStorage.getItem('current_room_code');
                let room = null;
                let roomId = currentRoomId || null;

                if (dbService && dbService.db && roomId) {
                    // Fetch from cloud
                    try {
                        room = await dbService.getRoom(roomId);
                    } catch (err) {
                        console.warn('Failed to fetch room from cloud:', err);
                    }
                    // Fetch cloud expenses
                    const cloudExpenses = await dbService.getExpenses(roomId).catch(() => []);
                    const data = { room: room || null, expenses: cloudExpenses || [], roommates: room?.members || [] };

                    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `splitnest_room_${roomCode || roomId || 'export'}.json`;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    URL.revokeObjectURL(url);
                } else {
                    const stored = roomCode ? localStorage.getItem('room_' + roomCode) : null;
                    const localRoom = stored ? JSON.parse(stored) : null;
                    const data = { room: localRoom || null, expenses: expenses || [], roommates: roommates || [] };

                    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `splitnest_room_${roomCode || 'export'}.json`;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    URL.revokeObjectURL(url);
                }

                const msg = document.getElementById('profileMessage');
                if (msg) {
                    msg.style.display = 'block';
                    msg.innerHTML = '<p style="color: #28a745;">Export started — check your downloads.</p>';
                }
            } catch (error) {
                console.error('Error exporting data:', error);
                alert('Could not export data: ' + error.message);
            }
        })();
    }

    function updateProfile() {
        (async () => {
            const newName = (document.getElementById('updateDisplayName') || {}).value?.trim();
            const newEmail = (document.getElementById('updateEmail') || {}).value?.trim();
            const msg = document.getElementById('profileMessage');

            const userId = localStorage.getItem('current_user_id');
            if (!userId) {
                if (msg) { msg.style.display = 'block'; msg.innerHTML = '<p style="color:#dc3545;">No local user session.</p>'; }
                return;
            }

            try {
                // Update cloud user if available
                if (dbService && dbService.db) {
                    try {
                        const ok = await dbService.updateUser(userId, { name: newName || undefined, email: newEmail || undefined });
                        if (!ok) console.warn('dbService.updateUser returned false');
                    } catch (err) {
                        console.warn('Error updating user in cloud:', err);
                    }

                    // Also update room members in cloud
                    if (currentRoomId) {
                        try {
                            const room = await dbService.getRoom(currentRoomId);
                            if (room) {
                                room.members = (room.members || []).map(m => {
                                    if ((m.user_id || m.id) === userId) {
                                        if (newName) m.name = newName;
                                        if (newEmail) m.email = newEmail;
                                    }
                                    return m;
                                });
                                await dbService.updateRoom(currentRoomId, { members: room.members });
                            }
                        } catch (err) {
                            console.warn('Error updating room members in cloud:', err);
                        }
                    }
                }

                // Local/demo update
                const roomCode = currentRoomCode || localStorage.getItem('current_room_code');
                if (roomCode) {
                    const stored = localStorage.getItem('room_' + roomCode);
                    if (stored) {
                        const room = JSON.parse(stored);
                        room.members = (room.members || []).map(m => {
                            if ((m.id || m.user_id) === userId) {
                                if (newName) m.name = newName;
                                if (newEmail) m.email = newEmail;
                            }
                            return m;
                        });
                        localStorage.setItem('room_' + roomCode, JSON.stringify(room));
                        roommates = room.members || [];
                    }
                }

                // Update currentUser if present
                if (currentUser) {
                    if (newName) currentUser.displayName = newName;
                    if (newEmail) currentUser.email = newEmail;
                }

                if (msg) { msg.style.display = 'block'; msg.innerHTML = '<p style="color:#28a745;">Profile updated.</p>'; }
                loadProfile();
            } catch (error) {
                console.error('Error updating profile:', error);
                if (msg) { msg.style.display = 'block'; msg.innerHTML = '<p style="color:#dc3545;">Error updating profile.</p>'; }
            }
        })();
    }

    function toggleNotifications() {
        const el = document.getElementById('notificationsToggle');
        const on = el && el.checked;
        localStorage.setItem('notify_enabled', on ? '1' : '0');
        const msg = document.getElementById('profileMessage');
        if (msg) { msg.style.display = 'block'; msg.innerHTML = `<p style="color:#28a745;">Notifications ${on ? 'enabled' : 'disabled'} (demo).</p>`; }
    }

    function deleteAccount() {
        // Demo helper: remove user from current room and clear local session
        if (!confirm('Delete local account and remove you from this room? This cannot be undone locally.')) return;
        (async () => {
            try {
                const userId = localStorage.getItem('current_user_id');
                if (!userId) { alert('No local user found.'); return; }
                const roomCode = currentRoomCode || localStorage.getItem('current_room_code');

                // Cloud removal: remove from users collection and from room members
                if (dbService && dbService.db) {
                    try {
                        if (currentRoomId) {
                            const room = await dbService.getRoom(currentRoomId);
                            if (room) {
                                room.members = (room.members || []).filter(m => (m.user_id || m.id) !== userId);
                                await dbService.updateRoom(currentRoomId, { members: room.members });
                            }
                        }

                        // Try removing user doc if exists
                        try {
                            await dbService.db.collection('users').doc(userId).delete();
                        } catch (e) {
                            console.warn('Could not delete user doc in cloud:', e);
                        }
                    } catch (err) {
                        console.warn('Error removing account in cloud:', err);
                    }
                }

                // Local removal
                if (roomCode) {
                    const stored = localStorage.getItem('room_' + roomCode);
                    if (stored) {
                        const room = JSON.parse(stored);
                        room.members = (room.members || []).filter(m => (m.id || m.user_id) !== userId);
                        localStorage.setItem('room_' + roomCode, JSON.stringify(room));
                    }
                }

                localStorage.removeItem('current_user_id');
                currentUser = null;
                alert('Local account deleted.');
                document.querySelector('.main-app').classList.remove('active');
                document.querySelector('.setup-screen').classList.add('active');
                switchSetupTab('create');
            } catch (error) {
                console.error('Error deleting account:', error);
                alert('Error: ' + error.message);
            }
        })();
    }
}

// ==================== RESET APP ====================

async function resetApp() {
    if (confirm('Are you sure you want to reset? You will return to the setup screen.')) {
        try {
            // Clean up
            unsubscribers.forEach(unsub => unsub());
            unsubscribers = [];
            
            if (syncManager && syncManager.stopRoomSync) {
                syncManager.stopRoomSync(currentRoomId);
            }
            
            // Reset state
            currentRoomId = null;
            currentRoomCode = null;
            roommates = [];
            expenses = [];
            
            // Clear current room from storage (but keep login)
            localStorage.removeItem('current_room_code');
            
            // Reset UI - show setup screen
            document.querySelector('.main-app').classList.remove('active');
            document.querySelectorAll('.setup-screen')[1]?.classList.add('active');
            
            // Reset create room form
            const roomNameEl = document.getElementById('roomName'); if (roomNameEl) roomNameEl.value = '';
            const userNameEl = document.getElementById('userName'); if (userNameEl) userNameEl.value = '';
            const setupEmailEl = document.getElementById('setupEmail'); if (setupEmailEl) setupEmailEl.value = '';
            const roommateInputEl = document.getElementById('roommateName'); if (roommateInputEl) roommateInputEl.value = '';
            if (typeof updateRoommatesList === 'function') updateRoommatesList();
            
            // Reset join room form
            document.getElementById('joinUserName').value = '';
            document.getElementById('joinUserEmail').value = '';
            document.getElementById('roomCode').value = '';
            document.getElementById('joinMessage').style.display = 'none';
            
            // Switch back to create tab
            switchSetupTab('create');
            
            alert('App reset successfully');
        } catch (error) {
            console.error('Error resetting:', error);
            alert('Reset completed with some warnings (check console)');
        }
    }
}

// ==================== AI FEATURES ====================

function loadInsights() {
    if (!aiService) {
        document.getElementById('insightsSummary').innerHTML = '<p style="color:#dc3545;">AI service not available</p>';
        return;
    }

    try {
        // Generate monthly insights
        const insights = aiService.generateMonthlyInsights(expenses, roommates);
        if (insights) {
            const summaryEl = document.getElementById('insightsSummary');
            summaryEl.innerHTML = insights.insights.split('\n').map(line => 
                `<p style="margin:5px 0;">${line}</p>`
            ).join('');
        }

        // Payment suggestion
        const suggestion = aiService.suggestNextPayer(expenses, roommates);
        if (suggestion) {
            const sugEl = document.getElementById('paymentSuggestion');
            sugEl.innerHTML = `
                <p style="margin:10px 0;"><strong>${suggestion.suggestion}</strong></p>
                <p style="color:#6c757d; font-size:0.9em; margin-top:10px;">This ensures fair burden sharing among roommates.</p>
            `;
        } else {
            document.getElementById('paymentSuggestion').innerHTML = '<p style="color:#6c757d;">Not enough data yet.</p>';
        }

        // Saving suggestions
        const savingSuggestions = aiService.generateSavingsSuggestions(expenses, insights?.categoryBreakdown);
        if (savingSuggestions && savingSuggestions.length > 0) {
            const savingsEl = document.getElementById('savingsSuggestions');
            savingsEl.innerHTML = savingSuggestions.map(s => `
                <div style="background:#f0f9ff; padding:15px; border-left:4px solid #667eea; margin:10px 0; border-radius:5px;">
                    <p><strong>${s.tip}</strong></p>
                    <p style="color:#666; font-size:0.9em; margin:5px 0;">Potential monthly savings: ₹${s.potential}</p>
                </div>
            `).join('');
        } else {
            document.getElementById('savingsSuggestions').innerHTML = '<p style="color:#6c757d;">Keep tracking expenses to get savings tips!</p>';
        }
    } catch (error) {
        console.error('Error loading insights:', error);
        document.getElementById('insightsSummary').innerHTML = '<p style="color:#dc3545;">Error loading insights</p>';
    }
}

function updateBudgetForecast() {
    if (!aiService) return;

    const budgetInput = document.getElementById('monthlyBudgetInput').value;
    const budget = parseFloat(budgetInput) || 20000;

    try {
        const forecast = aiService.predictMonthlyTotal(expenses, budget);
        if (forecast) {
            const forecastEl = document.getElementById('budgetForecast');
            const bgColor = forecast.overage > 0 ? '#ffe6e6' : '#e6ffe6';
            const borderColor = forecast.overage > 0 ? '#ff6b6b' : '#51cf66';

            forecastEl.innerHTML = `
                <div style="background:${bgColor}; padding:15px; border-left:4px solid ${borderColor}; border-radius:5px;">
                    <p><strong>Current Total:</strong> ₹${forecast.currentTotal.toFixed(2)}</p>
                    <p><strong>Projected by Month End:</strong> ₹${forecast.projectedTotal}</p>
                    <p><strong>Your Budget:</strong> ₹${forecast.monthlyBudget}</p>
                    <p style="margin-top:10px; font-weight:600; color:${forecast.overage > 0 ? '#dc3545' : '#28a745'};">
                        ${forecast.warning}
                    </p>
                    <div style="margin-top:10px; background:rgba(0,0,0,0.05); padding:10px; border-radius:5px;">
                        <p style="margin:0; font-size:0.9em;">Progress: ${forecast.percentage}% of budget</p>
                    </div>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error updating forecast:', error);
    }
}

function scanReceipt() {
    const imageInput = document.getElementById('receiptImage');
    if (!imageInput.files.length) {
        alert('Please select an image file');
        return;
    }

    const file = imageInput.files[0];
    
    if (!ocrService) {
        alert('OCR service not available. Please paste text instead.');
        return;
    }

    // Show loading message
    const resultsDiv = document.getElementById('scannerResults');
    resultsDiv.innerHTML = '<p style="text-align:center; color:#667eea;">🔍 Processing image with Tesseract.js... This may take 10-30 seconds...</p>';
    resultsDiv.style.display = 'block';

    // Extract text from image
    (async () => {
        try {
            const result = await ocrService.extractFromImage(file);
            
            if (!result.success || !result.text) {
                document.getElementById('receiptText').focus();
                resultsDiv.innerHTML = '<p style="color:#dc3545;">Could not extract text. Please paste the receipt text below manually.</p>';
                return;
            }

            // Set extracted text and parse it
            document.getElementById('receiptText').value = result.text;
            
            // Auto-parse
            parseReceipt();
            
            resultsDiv.innerHTML = `<p style="color:#28a745;">✅ Extracted ${result.text.length} characters from image</p>`;
        } catch (error) {
            console.error('OCR error:', error);
            resultsDiv.innerHTML = '<p style="color:#dc3545;">OCR failed. Please paste text manually or try a different image.</p>';
        }
    })();
}

function parseReceipt() {
    if (!aiService) {
        alert('AI service not available');
        return;
    }

    const receiptText = document.getElementById('receiptText').value.trim();
    if (!receiptText) {
        alert('Please enter receipt text or upload an image');
        return;
    }

    try {
        const extracted = aiService.parseReceiptText(receiptText);
        if (extracted) {
            scannedReceiptData = extracted;
            
            // Show results
            document.getElementById('scannerResults').style.display = 'block';
            document.getElementById('scannedAmount').textContent = extracted.amount || '0';
            document.getElementById('scannedShop').textContent = extracted.shopName || '—';
            document.getElementById('scannedCategory').textContent = extracted.category || 'other';
            document.getElementById('scannedDate').textContent = extracted.date || 'Today';
        }
    } catch (error) {
        console.error('Error parsing receipt:', error);
        alert('Could not parse receipt');
    }
}

function autoFillExpenseForm() {
    if (!scannedReceiptData.amount) {
        alert('Please scan a receipt first');
        return;
    }

    try {
        const titleInput = document.getElementById('expenseTitle');
        const amountInput = document.getElementById('expenseAmount');
        const categorySelect = document.getElementById('expenseCategory');
        const dateInput = document.getElementById('expenseDate');

        if (titleInput) titleInput.value = scannedReceiptData.shopName || scannedReceiptData.title || '';
        if (amountInput) amountInput.value = scannedReceiptData.amount || '';
        if (categorySelect) categorySelect.value = scannedReceiptData.category || 'other';
        if (dateInput && scannedReceiptData.date) dateInput.value = scannedReceiptData.date;

        // Open expense modal
        document.getElementById('expenseModal').classList.add('active');
        alert('✅ Expense form auto-filled! Review and confirm.');
    } catch (error) {
        console.error('Error auto-filling form:', error);
        alert('Could not fill form');
    }
}

function initializeChat() {
    const chatBox = document.getElementById('chatBox');
    if (!chatBox.dataset.initialized) {
        chatBox.innerHTML = `
            <div style="text-align:center; color:#6c757d;">
                <p>👋 Hi! I'm your AI expense assistant.</p>
                <p>Ask me about your expenses or add new ones naturally!</p>
                <p style="font-size:0.85em; margin-top:10px;">Examples: "How much do I owe?", "I spent 500 for groceries"</p>
            </div>
        `;
        chatBox.dataset.initialized = 'true';

        // Load and display chat history
        if (aiService && aiService.chatHistory.length > 0) {
            chatBox.innerHTML = '';
            aiService.chatHistory.forEach(msg => {
                const isUser = msg.role === 'user';
                const msgDiv = document.createElement('div');
                msgDiv.style.cssText = isUser 
                    ? 'background:#fff; padding:10px; margin:8px 0; border-radius:5px; text-align:right;'
                    : 'background:#e8f4f8; padding:10px; margin:8px 0; border-radius:5px; border-left:4px solid #667eea;';
                msgDiv.innerHTML = `<p style="margin:0;"><strong>${isUser ? 'You' : '🤖 AI'}:</strong> ${msg.content}</p>`;
                chatBox.appendChild(msgDiv);
            });
            chatBox.scrollTop = chatBox.scrollHeight;
        }
    }
}

function configureOpenAI() {
    const keyInput = document.getElementById('openaiApiKey');
    const key = keyInput.value.trim();

    if (!key) {
        alert('Please enter your OpenAI API key');
        return;
    }

    if (!aiService) {
        alert('AI service not available');
        return;
    }

    aiService.setOpenAIKey(key);
    localStorage.setItem('openai_api_key', key); // Store for persistence
    alert('✅ OpenAI API key configured! You now have smarter AI responses.');
}

function clearChatHistory() {
    if (!confirm('Clear all chat history? This cannot be undone.')) return;
    
    if (aiService) {
        aiService.clearChatHistory();
    }
    
    const chatBox = document.getElementById('chatBox');
    chatBox.innerHTML = `
        <div style="text-align:center; color:#6c757d;">
            <p>Chat history cleared. Start a new conversation!</p>
        </div>
    `;
    alert('✅ Chat history cleared');
}

function startVoiceInput() {
    if (!voiceRecognition) {
        alert('Voice input not supported in your browser. Please use Chrome, Edge, or Safari.');
        return;
    }

    const btn = document.getElementById('voiceBtn');
    btn.style.background = '#dc3545';
    btn.textContent = '🎤 Listening...';

    voiceRecognition.onstart = () => {
        console.log('Voice recognition started');
    };

    voiceRecognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
        }

        document.getElementById('assistantInput').value = transcript;
    };

    voiceRecognition.onend = () => {
        btn.style.background = '';
        btn.textContent = '🎤 Voice';
        console.log('Voice recognition ended');
    };

    voiceRecognition.onerror = (event) => {
        console.error('Voice error:', event.error);
        btn.style.background = '';
        btn.textContent = '🎤 Voice';
        alert('Voice input error: ' + event.error);
    };

    voiceRecognition.start();
}

function handleChatKeypress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

function sendChatMessage() {
    if (!aiService) {
        alert('AI service not available');
        return;
    }

    const input = document.getElementById('assistantInput');
    const message = input.value.trim();

    if (!message) return;

    const chatBox = document.getElementById('chatBox');

    // Add user message
    const userMsgDiv = document.createElement('div');
    userMsgDiv.style.cssText = 'background:#fff; padding:10px; margin:8px 0; border-radius:5px; text-align:right;';
    userMsgDiv.innerHTML = `<p style="margin:0;"><strong>You:</strong> ${message}</p>`;
    chatBox.appendChild(userMsgDiv);

    // Save to history
    aiService.addChatMessage('user', message);

    // Try to parse as expense entry
    const parsedExpense = aiService.parseExpenseFromText(message);
    let response = '';

    if (parsedExpense && parsedExpense.amount && parsedExpense.title) {
        // Auto-add expense
        const expense = {
            expense_id: 'ai-' + Date.now(),
            room_id: currentRoomId,
            user_id: localStorage.getItem('current_user_id'),
            title: parsedExpense.title,
            amount: parsedExpense.amount,
            category: parsedExpense.category,
            date: new Date(),
            notes: 'Added via AI Assistant',
            created_at: new Date()
        };
        expenses.push(expense);
        updateDashboard();
        response = `✅ Added: ${parsedExpense.title} (₹${parsedExpense.amount})\nCategory: ${parsedExpense.category}`;
    } else {
        // Use OpenAI if available, otherwise fall back to local
        if (aiService.openaiKey) {
            const btnEl = document.querySelector('button[onclick="sendChatMessage()"]');
            if (btnEl) btnEl.disabled = true;
            
            (async () => {
                try {
                    response = await aiService.getSmartResponse(message, expenses, roommates);
                } catch (error) {
                    console.error('OpenAI error:', error);
                    response = aiService.chatRespond(message, expenses, roommates, null);
                } finally {
                    if (btnEl) btnEl.disabled = false;
                    displayAIResponse(response, chatBox);
                }
            })();
            return; // Early return, response handled async
        } else {
            // Local response
            response = aiService.chatRespond(message, expenses, roommates, null);
        }
    }

    displayAIResponse(response, chatBox);
}

function displayAIResponse(response, chatBox) {
    // Add AI response
    const aiMsgDiv = document.createElement('div');
    aiMsgDiv.style.cssText = 'background:#e8f4f8; padding:10px; margin:8px 0; border-radius:5px; border-left:4px solid #667eea;';
    aiMsgDiv.innerHTML = `<p style="margin:0; white-space:pre-wrap;"><strong>🤖 AI:</strong> ${response}</p>`;
    chatBox.appendChild(aiMsgDiv);

    // Save to history
    if (aiService) {
        aiService.addChatMessage('assistant', response);
    }

    // Scroll to bottom
    chatBox.scrollTop = chatBox.scrollHeight;

    // Clear input
    document.getElementById('assistantInput').value = '';
}


