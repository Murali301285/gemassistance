// AI Assist Keyword Detection and Stats Helper
// Detects keywords and fetches relevant stats from Firestore

import { db } from '../config/firebase';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';

/**
 * Detect keywords in user message
 * @param {string} text - User input text
 * @returns {Object} - Detected keyword info
 */
export const detectKeywords = (text) => {
    const lowerText = text.toLowerCase();

    // Check for task keywords
    if (lowerText.includes('task') || lowerText.includes('tasks')) {
        return { keyword: 'tasks', route: 'Tasks' };
    }

    // Check for expense keywords
    if (lowerText.includes('expense') || lowerText.includes('expenses')) {
        return { keyword: 'expenses', route: 'Expenses' };
    }

    // Check for ticket keywords
    if (lowerText.includes('ticket') || lowerText.includes('tickets')) {
        return { keyword: 'tickets', route: 'Tickets' };
    }

    return null;
};

/**
 * Fetch task statistics for current user
 * @param {string} userId - Current user ID
 * @returns {Object} - Task stats
 */
export const fetchTaskStats = async (userId) => {
    try {
        const tasksRef = collection(db, 'tasks');
        const q = query(tasksRef, where('userId', '==', userId));
        const snapshot = await getDocs(q);

        let pending = 0;
        let open = 0;
        let total = snapshot.size;

        snapshot.forEach(doc => {
            const data = doc.data();
            if (data.status === 'pending') pending++;
            if (data.status === 'open' || data.status === 'pending') open++;
        });

        return { pending, open, total };
    } catch (error) {
        console.error('Error fetching task stats:', error);
        return { pending: 0, open: 0, total: 0 };
    }
};

/**
 * Fetch expense statistics for current month
 * @param {string} userId - Current user ID
 * @returns {Object} - Expense stats
 */
export const fetchExpenseStats = async (userId) => {
    try {
        const now = new Date();
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

        const expensesRef = collection(db, 'expenses');
        const q = query(
            expensesRef,
            where('userId', '==', userId),
            where('date', '>=', Timestamp.fromDate(firstDay)),
            where('date', '<=', Timestamp.fromDate(lastDay))
        );

        const snapshot = await getDocs(q);
        let total = 0;
        let count = snapshot.size;

        snapshot.forEach(doc => {
            const data = doc.data();
            total += data.amount || 0;
        });

        return { total, count, month: now.toLocaleString('default', { month: 'long' }) };
    } catch (error) {
        console.error('Error fetching expense stats:', error);
        return { total: 0, count: 0, month: '' };
    }
};

/**
 * Fetch ticket statistics for current user
 * @param {string} userId - Current user ID
 * @returns {Object} - Ticket stats
 */
export const fetchTicketStats = async (userId) => {
    try {
        // Tickets raised by user
        const ticketsRef = collection(db, 'tickets');
        const raisedQuery = query(ticketsRef, where('raisedById', '==', userId));
        const raisedSnapshot = await getDocs(raisedQuery);

        // Tickets assigned to user
        const assignedQuery = query(ticketsRef, where('assignedTo', '==', userId));
        const assignedSnapshot = await getDocs(assignedQuery);

        let raisedOpen = 0;
        let assignedOpen = 0;

        raisedSnapshot.forEach(doc => {
            const data = doc.data();
            if (data.status === 'open' || data.status === 'in-progress') raisedOpen++;
        });

        assignedSnapshot.forEach(doc => {
            const data = doc.data();
            if (data.status === 'open' || data.status === 'in-progress') assignedOpen++;
        });

        return {
            raised: raisedSnapshot.size,
            raisedOpen,
            assigned: assignedSnapshot.size,
            assignedOpen
        };
    } catch (error) {
        console.error('Error fetching ticket stats:', error);
        return { raised: 0, raisedOpen: 0, assigned: 0, assignedOpen: 0 };
    }
};

/**
 * Generate response message with stats
 * @param {string} keyword - Detected keyword
 * @param {Object} stats - Stats data
 * @returns {string} - Response message
 */
export const generateStatsMessage = (keyword, stats) => {
    switch (keyword) {
        case 'tasks':
            return `📋 **Task Summary**\n\n• Total Tasks: ${stats.total}\n• Pending: ${stats.pending}\n• Open: ${stats.open}\n\nWould you like to navigate to Tasks?`;

        case 'expenses':
            return `💰 **Expense Summary (${stats.month})**\n\n• Total Expenses: $${stats.total.toFixed(2)}\n• Number of Entries: ${stats.count}\n\nWould you like to navigate to Expenses?`;

        case 'tickets':
            let message = `🎫 **Ticket Summary**\n\n`;
            if (stats.raised > 0) {
                message += `• Tickets Raised: ${stats.raised} (${stats.raisedOpen} open)\n`;
            }
            if (stats.assigned > 0) {
                message += `• Assigned to You: ${stats.assigned} (${stats.assignedOpen} open)\n`;
            }
            if (stats.raised === 0 && stats.assigned === 0) {
                message += `• No tickets found\n`;
            }
            message += `\nWould you like to navigate to Tickets?`;
            return message;

        default:
            return '';
    }
};
