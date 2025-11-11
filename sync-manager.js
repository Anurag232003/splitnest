/**
 * Real-time Sync Manager
 * Manages local caching and real-time synchronization with Firestore
 */

class SyncManager {
    constructor(db) {
        this.db = db;
        this.cache = {
            rooms: {},
            expenses: {},
            settlements: {},
            users: {}
        };
        this.listeners = {};
        this.isSyncing = false;
        this.syncQueue = [];
    }

    /**
     * Initialize real-time sync for a room
     */
    initializeRoomSync(roomId, onUpdateCallback) {
        if (this.listeners[`room_${roomId}`]) {
            this.listeners[`room_${roomId}`](); // Unsubscribe existing
        }

        // Listen to room updates
        const unsubscribeRoom = this.db.collection('rooms').doc(roomId)
            .onSnapshot(doc => {
                if (doc.exists) {
                    this.cache.rooms[roomId] = { room_id: doc.id, ...doc.data() };
                    onUpdateCallback && onUpdateCallback('room', this.cache.rooms[roomId]);
                }
            }, error => console.error('Room sync error:', error));

        // Listen to expenses
        const unsubscribeExpenses = this.db.collection('expenses')
            .where('room_id', '==', roomId)
            .orderBy('date', 'desc')
            .onSnapshot(snapshot => {
                this.cache.expenses[roomId] = [];
                snapshot.docs.forEach(doc => {
                    this.cache.expenses[roomId].push({ 
                        expense_id: doc.id, 
                        ...doc.data() 
                    });
                });
                onUpdateCallback && onUpdateCallback('expenses', this.cache.expenses[roomId]);
            }, error => console.error('Expenses sync error:', error));

        // Listen to settlements
        const unsubscribeSettlements = this.db.collection('settlements')
            .where('room_id', '==', roomId)
            .onSnapshot(snapshot => {
                this.cache.settlements[roomId] = [];
                snapshot.docs.forEach(doc => {
                    this.cache.settlements[roomId].push({ 
                        settlement_id: doc.id, 
                        ...doc.data() 
                    });
                });
                onUpdateCallback && onUpdateCallback('settlements', this.cache.settlements[roomId]);
            }, error => console.error('Settlements sync error:', error));

        // Store unsubscribe functions
        this.listeners[`room_${roomId}`] = () => {
            unsubscribeRoom();
            unsubscribeExpenses();
            unsubscribeSettlements();
        };

        console.log(`Sync initialized for room: ${roomId}`);
    }

    /**
     * Stop syncing for a room
     */
    stopRoomSync(roomId) {
        if (this.listeners[`room_${roomId}`]) {
            this.listeners[`room_${roomId}`]();
            delete this.listeners[`room_${roomId}`];
            delete this.cache.rooms[roomId];
            delete this.cache.expenses[roomId];
            delete this.cache.settlements[roomId];
            console.log(`Sync stopped for room: ${roomId}`);
        }
    }

    /**
     * Queue an offline operation
     */
    queueOperation(operation) {
        this.syncQueue.push({
            ...operation,
            timestamp: new Date(),
            synced: false
        });
        this.saveSyncQueue();
    }

    /**
     * Save sync queue to localStorage for offline support
     */
    saveSyncQueue() {
        try {
            localStorage.setItem('syncQueue', JSON.stringify(this.syncQueue));
        } catch (error) {
            console.error('Error saving sync queue:', error);
        }
    }

    /**
     * Load sync queue from localStorage
     */
    loadSyncQueue() {
        try {
            const queue = localStorage.getItem('syncQueue');
            this.syncQueue = queue ? JSON.parse(queue) : [];
            return this.syncQueue;
        } catch (error) {
            console.error('Error loading sync queue:', error);
            return [];
        }
    }

    /**
     * Sync queued operations when connection is back
     */
    async syncQueuedOperations() {
        if (this.isSyncing || this.syncQueue.length === 0) return;

        this.isSyncing = true;
        const failedOperations = [];

        for (const operation of this.syncQueue) {
            if (operation.synced) continue;

            try {
                switch (operation.type) {
                    case 'addExpense':
                        await this.db.collection('expenses').add(operation.data);
                        operation.synced = true;
                        break;
                    case 'updateExpense':
                        await this.db.collection('expenses')
                            .doc(operation.id)
                            .update(operation.data);
                        operation.synced = true;
                        break;
                    case 'deleteExpense':
                        await this.db.collection('expenses')
                            .doc(operation.id)
                            .delete();
                        operation.synced = true;
                        break;
                    default:
                        console.warn(`Unknown operation type: ${operation.type}`);
                }
            } catch (error) {
                console.error(`Failed to sync operation:`, error);
                failedOperations.push(operation);
            }
        }

        // Remove synced operations
        this.syncQueue = this.syncQueue.filter(op => !op.synced);
        this.saveSyncQueue();

        this.isSyncing = false;
        return {
            syncedCount: this.syncQueue.length - failedOperations.length,
            failedCount: failedOperations.length
        };
    }

    /**
     * Get cached data
     */
    getCachedRoom(roomId) {
        return this.cache.rooms[roomId];
    }

    getCachedExpenses(roomId) {
        return this.cache.expenses[roomId] || [];
    }

    getCachedSettlements(roomId) {
        return this.cache.settlements[roomId] || [];
    }

    /**
     * Clear all cache
     */
    clearCache() {
        this.cache = {
            rooms: {},
            expenses: {},
            settlements: {},
            users: {}
        };
    }

    /**
     * Monitor connection status
     */
    monitorConnection(onConnectionChange) {
        // Online status
        window.addEventListener('online', async () => {
            console.log('Connection restored');
            onConnectionChange && onConnectionChange(true);
            await this.syncQueuedOperations();
        });

        // Offline status
        window.addEventListener('offline', () => {
            console.log('Connection lost');
            onConnectionChange && onConnectionChange(false);
        });

        // Initial connection status
        onConnectionChange && onConnectionChange(navigator.onLine);
    }
}

window.SyncManager = SyncManager;
