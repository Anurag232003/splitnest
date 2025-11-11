// Cloud Functions for Firebase (Deploy to Firebase Functions)
// File: functions/index.js

const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();

/**
 * Monthly Cron Job to Archive and Reset Expenses
 * Runs on the 1st of every month at 00:00 UTC
 * Schedule: "0 0 1 * *" (cron format: minute hour day month dayOfWeek)
 */
exports.monthlyArchiveAndReset = functions.pubsub
    .schedule('0 0 1 * *')
    .timeZone('UTC')
    .onRun(async (context) => {
        console.log('Starting monthly archive and reset process...');

        try {
            // Get all active rooms
            const roomsSnapshot = await db.collection('rooms')
                .where('status', '==', 'active')
                .get();

            if (roomsSnapshot.empty) {
                console.log('No active rooms found');
                return null;
            }

            const lastDay = new Date();
            lastDay.setHours(0, 0, 0, 0);

            // Process each room
            const archivePromises = roomsSnapshot.docs.map(roomDoc => {
                return archiveAndResetRoom(roomDoc.id, lastDay);
            });

            await Promise.all(archivePromises);
            console.log(`Successfully processed ${archivePromises.length} rooms`);
            return null;
        } catch (error) {
            console.error('Error in monthly archive and reset:', error);
            return null;
        }
    });

/**
 * Archive a room's monthly data and reset for new month
 */
async function archiveAndResetRoom(roomId, archiveDate) {
    try {
        const startOfMonth = new Date(archiveDate.getFullYear(), archiveDate.getMonth(), 1);
        const endOfMonth = new Date(archiveDate.getFullYear(), archiveDate.getMonth() + 1, 1);

        // Get all expenses for the month
        const expensesSnapshot = await db.collection('expenses')
            .where('room_id', '==', roomId)
            .where('date', '>=', startOfMonth)
            .where('date', '<', endOfMonth)
            .get();

        // Get all settlements for the month
        const settlementsSnapshot = await db.collection('settlements')
            .where('room_id', '==', roomId)
            .where('month', '==', archiveDate.getMonth())
            .where('year', '==', archiveDate.getFullYear())
            .get();

        // Get room data
        const roomDoc = await db.collection('rooms').doc(roomId).get();
        const roomData = roomDoc.data();

        // Calculate totals
        const totalAmount = expensesSnapshot.docs.reduce((sum, doc) => {
            return sum + (doc.data().amount || 0);
        }, 0);

        const expensesByCategory = {};
        const expensesByUser = {};

        expensesSnapshot.docs.forEach(doc => {
            const expense = doc.data();
            
            // By category
            expensesByCategory[expense.category] = 
                (expensesByCategory[expense.category] || 0) + expense.amount;
            
            // By user
            expensesByUser[expense.user_id] = 
                (expensesByUser[expense.user_id] || 0) + expense.amount;
        });

        // Create archive document
        const archiveData = {
            room_id: roomId,
            room_name: roomData.room_name,
            month: archiveDate.getMonth(),
            year: archiveDate.getFullYear(),
            month_string: new Date(archiveDate.getFullYear(), archiveDate.getMonth()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            total_expenses: expensesSnapshot.size,
            total_amount: totalAmount,
            expenses_by_category: expensesByCategory,
            expenses_by_user: expensesByUser,
            settlements_count: settlementsSnapshot.size,
            members: roomData.members || [],
            archived_at: new Date(),
            archived_by: 'system'
        };

        // Save archive
        await db.collection('archives').add(archiveData);
        console.log(`Archived month for room ${roomId}: ${archiveData.month_string}`);

        // Delete expenses for the month (after archiving)
        const batch = db.batch();
        expensesSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });

        // Delete settlements for the month
        settlementsSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });

        // Update room to start new month
        batch.update(db.collection('rooms').doc(roomId), {
            month_start: new Date(),
            updated_at: new Date()
        });

        await batch.commit();
        console.log(`Reset data for room ${roomId}`);

        // Send notification to room members (optional)
        await notifyRoomMembers(roomId, archiveData);

        return { success: true, roomId, month: archiveData.month_string };
    } catch (error) {
        console.error(`Error processing room ${roomId}:`, error);
        return { success: false, roomId, error: error.message };
    }
}

/**
 * Notify room members about monthly archive
 */
async function notifyRoomMembers(roomId, archiveData) {
    try {
        // You can integrate with FCM, email, or Slack here
        console.log(`Notification sent for room ${roomId}: ${archiveData.month_string} archived`);
        
        // Example: Send email notification
        // const nodemailer = require('nodemailer');
        // const members = archiveData.members;
        // members.forEach(member => {
        //     sendArchiveNotificationEmail(member.email, archiveData);
        // });
    } catch (error) {
        console.error('Error sending notifications:', error);
    }
}

/**
 * On-demand function to manually trigger archive and reset
 */
exports.manualArchiveAndReset = functions.https
    .onCall(async (data, context) => {
        // Check authentication
        if (!context.auth) {
            throw new functions.https.HttpsError(
                'unauthenticated',
                'The function must be called while authenticated.'
            );
        }

        const roomId = data.roomId;
        if (!roomId) {
            throw new functions.https.HttpsError(
                'invalid-argument',
                'roomId is required'
            );
        }

        try {
            const result = await archiveAndResetRoom(roomId, new Date());
            return result;
        } catch (error) {
            console.error('Error in manual archive:', error);
            throw new functions.https.HttpsError('internal', error.message);
        }
    });

/**
 * Get archive history for a room
 */
exports.getArchiveHistory = functions.https
    .onCall(async (data, context) => {
        const roomId = data.roomId;
        
        if (!roomId) {
            throw new functions.https.HttpsError(
                'invalid-argument',
                'roomId is required'
            );
        }

        try {
            const snapshot = await db.collection('archives')
                .where('room_id', '==', roomId)
                .orderBy('archived_at', 'desc')
                .get();

            const archives = snapshot.docs.map(doc => ({
                archive_id: doc.id,
                ...doc.data()
            }));

            return { success: true, archives };
        } catch (error) {
            console.error('Error fetching archives:', error);
            throw new functions.https.HttpsError('internal', error.message);
        }
    });

/**
 * Function to calculate settlements for a room
 */
exports.calculateSettlements = functions.https
    .onCall(async (data, context) => {
        const roomId = data.roomId;
        const month = data.month ? new Date(data.month) : new Date();

        if (!roomId) {
            throw new functions.https.HttpsError(
                'invalid-argument',
                'roomId is required'
            );
        }

        try {
            const startDate = new Date(month.getFullYear(), month.getMonth(), 1);
            const endDate = new Date(month.getFullYear(), month.getMonth() + 1, 1);

            // Get expenses
            const expensesSnapshot = await db.collection('expenses')
                .where('room_id', '==', roomId)
                .where('date', '>=', startDate)
                .where('date', '<', endDate)
                .get();

            // Get room
            const roomDoc = await db.collection('rooms').doc(roomId).get();
            const room = roomDoc.data();

            if (!room) {
                throw new Error('Room not found');
            }

            const expenses = expensesSnapshot.docs.map(doc => doc.data());
            const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
            const perPerson = totalExpenses / room.members.length;

            // Calculate balances
            const balances = {};
            room.members.forEach(member => {
                const paid = expenses
                    .filter(e => e.user_id === member.user_id)
                    .reduce((sum, e) => sum + e.amount, 0);
                balances[member.user_id] = {
                    name: member.name,
                    paid: paid,
                    owes: perPerson,
                    balance: paid - perPerson
                };
            });

            return {
                success: true,
                room_id: roomId,
                month: month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
                total_amount: totalExpenses,
                per_person: perPerson,
                balances
            };
        } catch (error) {
            console.error('Error calculating settlements:', error);
            throw new functions.https.HttpsError('internal', error.message);
        }
    });

module.exports = {
    monthlyArchiveAndReset,
    manualArchiveAndReset,
    getArchiveHistory,
    calculateSettlements
};
