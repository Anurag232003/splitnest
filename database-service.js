/**
 * Database Service - Handles all real-time Firestore operations
 * Manages Users, Rooms, Expenses, and Settlements
 */

class DatabaseService {
    constructor(db) {
        this.db = db;
        this.currentUser = null;
        this.currentRoom = null;
    }

    // ==================== USER OPERATIONS ====================
    
    async createUser(userId, name, email) {
        try {
            await this.db.collection('users').doc(userId).set({
                user_id: userId,
                name: name,
                email: email,
                created_at: new Date(),
                updated_at: new Date()
            });
            this.currentUser = { user_id: userId, name, email };
            return true;
        } catch (error) {
            console.error('Error creating user:', error);
            return false;
        }
    }

    async getUser(userId) {
        try {
            const doc = await this.db.collection('users').doc(userId).get();
            return doc.exists ? doc.data() : null;
        } catch (error) {
            console.error('Error fetching user:', error);
            return null;
        }
    }

    async updateUser(userId, data) {
        try {
            await this.db.collection('users').doc(userId).update({
                ...data,
                updated_at: new Date()
            });
            return true;
        } catch (error) {
            console.error('Error updating user:', error);
            return false;
        }
    }

    // ==================== ROOM OPERATIONS ====================

    async createRoom(roomName, members, userId) {
        try {
            const roomData = {
                room_id: this.db.collection('rooms').doc().id,
                room_name: roomName,
                month_start: new Date(),
                members: members.map(m => ({
                    user_id: m.id,
                    name: m.name,
                    joined_date: new Date()
                })),
                created_by: userId,
                created_at: new Date(),
                updated_at: new Date(),
                status: 'active'
            };

            const docRef = await this.db.collection('rooms').add(roomData);
            const room = { ...roomData, room_id: docRef.id };
            this.currentRoom = room;
            return room;
        } catch (error) {
            console.error('Error creating room:', error);
            return null;
        }
    }

    async getRoom(roomId) {
        try {
            const doc = await this.db.collection('rooms').doc(roomId).get();
            return doc.exists ? { room_id: doc.id, ...doc.data() } : null;
        } catch (error) {
            console.error('Error fetching room:', error);
            return null;
        }
    }

    async updateRoom(roomId, data) {
        try {
            await this.db.collection('rooms').doc(roomId).update({
                ...data,
                updated_at: new Date()
            });
            if (this.currentRoom?.room_id === roomId) {
                this.currentRoom = { ...this.currentRoom, ...data };
            }
            return true;
        } catch (error) {
            console.error('Error updating room:', error);
            return false;
        }
    }

    // ==================== EXPENSE OPERATIONS ====================

    async addExpense(roomId, expense) {
        try {
            const expenseData = {
                room_id: roomId,
                user_id: expense.paidBy,
                title: expense.title,
                amount: expense.amount,
                category: expense.category,
                date: new Date(expense.date),
                notes: expense.notes || '',
                created_at: new Date(),
                updated_at: new Date()
            };

            const docRef = await this.db.collection('expenses').add(expenseData);
            return { expense_id: docRef.id, ...expenseData };
        } catch (error) {
            console.error('Error adding expense:', error);
            return null;
        }
    }

    async getExpenses(roomId, month = null) {
        try {
            let query = this.db.collection('expenses').where('room_id', '==', roomId);

            if (month) {
                const startDate = new Date(month.getFullYear(), month.getMonth(), 1);
                const endDate = new Date(month.getFullYear(), month.getMonth() + 1, 1);
                query = query.where('date', '>=', startDate).where('date', '<', endDate);
            }

            const snapshot = await query.orderBy('date', 'desc').get();
            return snapshot.docs.map(doc => ({ expense_id: doc.id, ...doc.data() }));
        } catch (error) {
            console.error('Error fetching expenses:', error);
            return [];
        }
    }

    async deleteExpense(expenseId) {
        try {
            await this.db.collection('expenses').doc(expenseId).delete();
            return true;
        } catch (error) {
            console.error('Error deleting expense:', error);
            return false;
        }
    }

    async updateExpense(expenseId, data) {
        try {
            await this.db.collection('expenses').doc(expenseId).update({
                ...data,
                updated_at: new Date()
            });
            return true;
        } catch (error) {
            console.error('Error updating expense:', error);
            return false;
        }
    }

    // ==================== SETTLEMENT OPERATIONS ====================

    async calculateSettlements(roomId, month = null) {
        try {
            const expenses = await this.getExpenses(roomId, month);
            const room = await this.getRoom(roomId);

            if (!room || !expenses.length) {
                return [];
            }

            const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
            const perPerson = totalExpenses / room.members.length;

            const balances = {};
            room.members.forEach(member => {
                const paid = expenses
                    .filter(e => e.user_id === member.user_id)
                    .reduce((sum, e) => sum + e.amount, 0);
                balances[member.user_id] = paid - perPerson;
            });

            return this.simplifySettlements(balances, room.members);
        } catch (error) {
            console.error('Error calculating settlements:', error);
            return [];
        }
    }

    simplifySettlements(balances, members) {
        const creditors = [];
        const debtors = [];

        Object.entries(balances).forEach(([userId, balance]) => {
            const member = members.find(m => m.user_id === userId);
            if (balance > 0.01) {
                creditors.push({ user_id: userId, name: member.name, amount: balance });
            } else if (balance < -0.01) {
                debtors.push({ user_id: userId, name: member.name, amount: Math.abs(balance) });
            }
        });

        const settlements = [];
        let i = 0, j = 0;

        while (i < creditors.length && j < debtors.length) {
            const amount = Math.min(creditors[i].amount, debtors[j].amount);
            settlements.push({
                from: debtors[j],
                to: creditors[i],
                amount: amount,
                settled: false
            });

            creditors[i].amount -= amount;
            debtors[j].amount -= amount;

            if (creditors[i].amount < 0.01) i++;
            if (debtors[j].amount < 0.01) j++;
        }

        return settlements;
    }

    async saveSettlements(roomId, month, settlements) {
        try {
            const batch = this.db.batch();
            const settlementYear = month.getFullYear();
            const settlementMonth = month.getMonth();

            settlements.forEach(settlement => {
                const docRef = this.db.collection('settlements').doc();
                batch.set(docRef, {
                    room_id: roomId,
                    month: settlementMonth,
                    year: settlementYear,
                    from_user_id: settlement.from.user_id,
                    to_user_id: settlement.to.user_id,
                    amount: settlement.amount,
                    settled: false,
                    created_at: new Date()
                });
            });

            await batch.commit();
            return true;
        } catch (error) {
            console.error('Error saving settlements:', error);
            return false;
        }
    }

    async getSettlements(roomId, month = null) {
        try {
            let query = this.db.collection('settlements').where('room_id', '==', roomId);

            if (month) {
                query = query.where('month', '==', month.getMonth())
                            .where('year', '==', month.getFullYear());
            }

            const snapshot = await query.get();
            return snapshot.docs.map(doc => ({ settlement_id: doc.id, ...doc.data() }));
        } catch (error) {
            console.error('Error fetching settlements:', error);
            return [];
        }
    }

    // ==================== REAL-TIME LISTENERS ====================

    onRoomUpdate(roomId, callback) {
        return this.db.collection('rooms').doc(roomId).onSnapshot(doc => {
            if (doc.exists) {
                callback({ room_id: doc.id, ...doc.data() });
            }
        }, error => {
            console.error('Error listening to room updates:', error);
        });
    }

    onExpensesUpdate(roomId, callback) {
        return this.db.collection('expenses')
            .where('room_id', '==', roomId)
            .orderBy('date', 'desc')
            .onSnapshot(snapshot => {
                const expenses = snapshot.docs.map(doc => ({ 
                    expense_id: doc.id, 
                    ...doc.data() 
                }));
                callback(expenses);
            }, error => {
                console.error('Error listening to expenses:', error);
            });
    }

    onSettlementsUpdate(roomId, callback) {
        return this.db.collection('settlements')
            .where('room_id', '==', roomId)
            .onSnapshot(snapshot => {
                const settlements = snapshot.docs.map(doc => ({ 
                    settlement_id: doc.id, 
                    ...doc.data() 
                }));
                callback(settlements);
            }, error => {
                console.error('Error listening to settlements:', error);
            });
    }

    // ==================== ARCHIVE & RESET ====================

    async archiveMonth(roomId, month) {
        try {
            const expenses = await this.getExpenses(roomId, month);
            const settlements = await this.getSettlements(roomId, month);

            const archiveData = {
                room_id: roomId,
                month: month.getMonth(),
                year: month.getFullYear(),
                total_expenses: expenses.length,
                total_amount: expenses.reduce((sum, e) => sum + e.amount, 0),
                settlements: settlements,
                archived_at: new Date()
            };

            await this.db.collection('archives').add(archiveData);
            return archiveData;
        } catch (error) {
            console.error('Error archiving month:', error);
            return null;
        }
    }

    async resetMonthlyData(roomId) {
        try {
            const currentMonth = new Date();
            
            // Archive the current month
            await this.archiveMonth(roomId, currentMonth);

            // Delete all expenses from current month
            const expenses = await this.getExpenses(roomId, currentMonth);
            const batch = this.db.batch();

            expenses.forEach(expense => {
                batch.delete(this.db.collection('expenses').doc(expense.expense_id));
            });

            // Delete settlements from current month
            const settlements = await this.getSettlements(roomId, currentMonth);
            settlements.forEach(settlement => {
                batch.delete(this.db.collection('settlements').doc(settlement.settlement_id));
            });

            // Update room's month_start
            batch.update(this.db.collection('rooms').doc(roomId), {
                month_start: new Date(),
                updated_at: new Date()
            });

            await batch.commit();
            return true;
        } catch (error) {
            console.error('Error resetting monthly data:', error);
            return false;
        }
    }
}

// Export service
window.DatabaseService = DatabaseService;
