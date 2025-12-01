import { db } from '../config/firebase';
import {
    collection,
    doc,
    getDoc,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    orderBy,
    where,
    Timestamp,
    serverTimestamp,
    writeBatch,
    increment
} from 'firebase/firestore';

// ==================== COLLECTION NAMES ====================
const COLLECTIONS = {
    ORGANIZATIONS: 'organizations',
    PROJECTS: 'projects',
    USERS: 'users',
    ACTIVITIES: 'activities',
    CATEGORIES: 'categories',
    CURRENCY: 'currency',
    EXPENSES: 'expenses',
    ADVANCES: 'advances',
    TASKS: 'tasks',
    TICKETS: 'tickets',
    NOTIFICATIONS: 'notifications',
};

// ==================== HELPER FUNCTIONS ====================

const addAuditFields = (data, userId, isUpdate = false) => {
    const fields = {
        ...data,
        updatedAt: serverTimestamp(),
    };

    if (!isUpdate) {
        fields.createdAt = serverTimestamp();
        fields.createdBy = userId;
    }

    if (isUpdate && userId) {
        fields.updatedBy = userId;
    }

    return fields;
};

// ==================== ORGANIZATIONS ====================

export const createOrganization = async (data, userId) => {
    try {
        const orgData = addAuditFields({
            ...data,
            isActive: true,
        }, userId);

        const docRef = await addDoc(collection(db, COLLECTIONS.ORGANIZATIONS), orgData);
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error creating organization:', error);
        return { success: false, error: error.message };
    }
};

export const getOrganizations = async (includeInactive = false) => {
    try {
        let q = query(
            collection(db, COLLECTIONS.ORGANIZATIONS),
            orderBy('name', 'asc')
        );

        if (!includeInactive) {
            q = query(
                collection(db, COLLECTIONS.ORGANIZATIONS),
                where('isActive', '==', true),
                orderBy('name', 'asc')
            );
        }

        const querySnapshot = await getDocs(q);
        const organizations = [];
        querySnapshot.forEach((doc) => {
            organizations.push({ id: doc.id, ...doc.data() });
        });
        return { success: true, data: organizations };
    } catch (error) {
        console.error('Error fetching organizations:', error);
        return { success: false, error: error.message, data: [] };
    }
};

export const updateOrganization = async (id, data, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.ORGANIZATIONS, id);
        const updateData = addAuditFields(data, userId, true);
        await updateDoc(docRef, updateData);
        return { success: true };
    } catch (error) {
        console.error('Error updating organization:', error);
        return { success: false, error: error.message };
    }
};

export const deleteOrganization = async (id, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.ORGANIZATIONS, id);
        await updateDoc(docRef, {
            isActive: false,
            deletedAt: serverTimestamp(),
            deletedBy: userId
        });
        return { success: true };
    } catch (error) {
        console.error('Error deleting organization:', error);
        return { success: false, error: error.message };
    }
};

// ==================== PROJECTS ====================

export const createProject = async (data, userId) => {
    try {
        const projectData = addAuditFields({
            ...data,
            isActive: true,
            status: data.status || 'Not Started',
        }, userId);

        const docRef = await addDoc(collection(db, COLLECTIONS.PROJECTS), projectData);
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error creating project:', error);
        return { success: false, error: error.message };
    }
};

export const getProjects = async (includeCompleted = false, organizationId = null) => {
    try {
        let constraints = [orderBy('name', 'asc')];

        if (!includeCompleted) {
            constraints.unshift(where('status', '!=', 'Completed'));
        }

        constraints.unshift(where('isActive', '==', true));

        if (organizationId) {
            constraints.unshift(where('organizationId', '==', organizationId));
        }

        const q = query(collection(db, COLLECTIONS.PROJECTS), ...constraints);
        const querySnapshot = await getDocs(q);
        const projects = [];
        querySnapshot.forEach((doc) => {
            projects.push({ id: doc.id, ...doc.data() });
        });
        return { success: true, data: projects };
    } catch (error) {
        console.error('Error fetching projects:', error);
        return { success: false, error: error.message, data: [] };
    }
};

export const updateProject = async (id, data, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.PROJECTS, id);
        const updateData = addAuditFields(data, userId, true);
        await updateDoc(docRef, updateData);
        return { success: true };
    } catch (error) {
        console.error('Error updating project:', error);
        return { success: false, error: error.message };
    }
};

export const deleteProject = async (id, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.PROJECTS, id);
        await updateDoc(docRef, {
            isActive: false,
            deletedAt: serverTimestamp(),
            deletedBy: userId
        });
        return { success: true };
    } catch (error) {
        console.error('Error deleting project:', error);
        return { success: false, error: error.message };
    }
};

// ==================== USERS ====================

export const getUsers = async (includeDisabled = false) => {
    try {
        let q = query(
            collection(db, COLLECTIONS.USERS),
            orderBy('firstName', 'asc')
        );

        if (!includeDisabled) {
            q = query(
                collection(db, COLLECTIONS.USERS),
                where('isDisabled', '==', false),
                orderBy('firstName', 'asc')
            );
        }

        const querySnapshot = await getDocs(q);
        const users = [];
        querySnapshot.forEach((doc) => {
            users.push({ id: doc.id, ...doc.data() });
        });
        return { success: true, data: users };
    } catch (error) {
        console.error('Error fetching users:', error);
        return { success: false, error: error.message, data: [] };
    }
};

export const getPendingUsers = async () => {
    try {
        const q = query(
            collection(db, COLLECTIONS.USERS),
            where('isApproved', '==', false),
            where('rejectedAt', '==', null),
            orderBy('createdAt', 'desc')
        );

        const querySnapshot = await getDocs(q);
        const users = [];
        querySnapshot.forEach((doc) => {
            users.push({ id: doc.id, ...doc.data() });
        });
        return { success: true, data: users };
    } catch (error) {
        console.error('Error fetching pending users:', error);
        return { success: false, error: error.message, data: [] };
    }
};

export const approveUser = async (userId, approvedBy) => {
    try {
        const docRef = doc(db, COLLECTIONS.USERS, userId);
        await updateDoc(docRef, {
            isApproved: true,
            approvedBy,
            approvedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });

        // Create notification
        await createNotification({
            userId,
            type: 'signup_approved',
            title: 'Account Approved',
            message: 'Your account has been approved. You can now login.',
        });

        return { success: true };
    } catch (error) {
        console.error('Error approving user:', error);
        return { success: false, error: error.message };
    }
};

export const rejectUser = async (userId, rejectedBy, reason) => {
    try {
        const docRef = doc(db, COLLECTIONS.USERS, userId);
        await updateDoc(docRef, {
            rejectedBy,
            rejectedAt: serverTimestamp(),
            rejectionReason: reason,
            updatedAt: serverTimestamp(),
        });

        // Create notification
        await createNotification({
            userId,
            type: 'signup_rejected',
            title: 'Account Rejected',
            message: reason || 'Your account has been rejected.',
        });

        return { success: true };
    } catch (error) {
        console.error('Error rejecting user:', error);
        return { success: false, error: error.message };
    }
};

export const updateUser = async (id, data, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.USERS, id);
        const updateData = addAuditFields(data, userId, true);
        await updateDoc(docRef, updateData);
        return { success: true };
    } catch (error) {
        console.error('Error updating user:', error);
        return { success: false, error: error.message };
    }
};

// ==================== ACTIVITIES ====================

export const createActivity = async (data, userId) => {
    try {
        const activityData = addAuditFields({
            ...data,
            isActive: true,
        }, userId);

        const docRef = await addDoc(collection(db, COLLECTIONS.ACTIVITIES), activityData);
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error creating activity:', error);
        return { success: false, error: error.message };
    }
};

export const getActivities = async () => {
    try {
        const q = query(
            collection(db, COLLECTIONS.ACTIVITIES),
            where('isActive', '==', true),
            orderBy('name', 'asc')
        );

        const querySnapshot = await getDocs(q);
        const activities = [];
        querySnapshot.forEach((doc) => {
            activities.push({ id: doc.id, ...doc.data() });
        });
        return { success: true, data: activities };
    } catch (error) {
        console.error('Error fetching activities:', error);
        return { success: false, error: error.message, data: [] };
    }
};

export const updateActivity = async (id, data, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.ACTIVITIES, id);
        const updateData = addAuditFields(data, userId, true);
        await updateDoc(docRef, updateData);
        return { success: true };
    } catch (error) {
        console.error('Error updating activity:', error);
        return { success: false, error: error.message };
    }
};

export const deleteActivity = async (id, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.ACTIVITIES, id);
        await updateDoc(docRef, {
            isActive: false,
            deletedAt: serverTimestamp(),
            deletedBy: userId
        });
        return { success: true };
    } catch (error) {
        console.error('Error deleting activity:', error);
        return { success: false, error: error.message };
    }
};

// ==================== CATEGORIES ====================

export const createCategory = async (data, userId) => {
    try {
        const categoryData = addAuditFields({
            ...data,
            isActive: true,
        }, userId);

        const docRef = await addDoc(collection(db, COLLECTIONS.CATEGORIES), categoryData);
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error creating category:', error);
        return { success: false, error: error.message };
    }
};

export const getCategories = async () => {
    try {
        const q = query(
            collection(db, COLLECTIONS.CATEGORIES),
            where('isActive', '==', true),
            orderBy('sortOrder', 'asc'),
            orderBy('name', 'asc')
        );

        const querySnapshot = await getDocs(q);
        const categories = [];
        querySnapshot.forEach((doc) => {
            categories.push({ id: doc.id, ...doc.data() });
        });
        return { success: true, data: categories };
    } catch (error) {
        console.error('Error fetching categories:', error);
        return { success: false, error: error.message, data: [] };
    }
};

export const updateCategory = async (id, data, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.CATEGORIES, id);
        const updateData = addAuditFields(data, userId, true);
        await updateDoc(docRef, updateData);
        return { success: true };
    } catch (error) {
        console.error('Error updating category:', error);
        return { success: false, error: error.message };
    }
};

export const deleteCategory = async (id, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.CATEGORIES, id);
        await updateDoc(docRef, {
            isActive: false,
            deletedAt: serverTimestamp(),
            deletedBy: userId
        });
        return { success: true };
    } catch (error) {
        console.error('Error deleting category:', error);
        return { success: false, error: error.message };
    }
};

// ==================== CURRENCY ====================

export const createCurrency = async (data, userId) => {
    try {
        const currencyData = addAuditFields({
            ...data,
            isActive: true,
        }, userId);

        const docRef = await addDoc(collection(db, COLLECTIONS.CURRENCY), currencyData);
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error creating currency:', error);
        return { success: false, error: error.message };
    }
};

export const getCurrencies = async () => {
    try {
        const q = query(
            collection(db, COLLECTIONS.CURRENCY),
            where('isActive', '==', true),
            orderBy('code', 'asc')
        );

        const querySnapshot = await getDocs(q);
        const currencies = [];
        querySnapshot.forEach((doc) => {
            currencies.push({ id: doc.id, ...doc.data() });
        });
        return { success: true, data: currencies };
    } catch (error) {
        console.error('Error fetching currencies:', error);
        return { success: false, error: error.message, data: [] };
    }
};

export const updateCurrency = async (id, data, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.CURRENCY, id);
        const updateData = addAuditFields(data, userId, true);
        await updateDoc(docRef, updateData);
        return { success: true };
    } catch (error) {
        console.error('Error updating currency:', error);
        return { success: false, error: error.message };
    }
};

export const deleteCurrency = async (id, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.CURRENCY, id);
        await updateDoc(docRef, {
            isActive: false,
            deletedAt: serverTimestamp(),
            deletedBy: userId
        });
        return { success: true };
    } catch (error) {
        console.error('Error deleting currency:', error);
        return { success: false, error: error.message };
    }
};

// ==================== EXPENSES ====================

export const createExpense = async (data, userId) => {
    try {
        const expenseData = addAuditFields({
            ...data,
            userId,
            status: 'draft',
            advanceAdjusted: 0,
            advanceIds: [],
        }, userId);

        const docRef = await addDoc(collection(db, COLLECTIONS.EXPENSES), expenseData);
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error creating expense:', error);
        return { success: false, error: error.message };
    }
};

export const submitExpense = async (expenseId, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.EXPENSES, expenseId);
        await updateDoc(docRef, {
            status: 'submitted',
            submittedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });

        // Notify approval manager
        const expenseDoc = await getDoc(docRef);
        const expenseData = expenseDoc.data();

        // Get user with approval rights
        // You'll need to implement logic to find approval manager

        return { success: true };
    } catch (error) {
        console.error('Error submitting expense:', error);
        return { success: false, error: error.message };
    }
};

export const approveExpense = async (expenseId, approvedBy) => {
    try {
        const docRef = doc(db, COLLECTIONS.EXPENSES, expenseId);
        await updateDoc(docRef, {
            status: 'approved',
            approvedBy,
            approvedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });

        const expenseDoc = await getDoc(docRef);
        const expenseData = expenseDoc.data();

        // Notify user
        await createNotification({
            userId: expenseData.userId,
            type: 'expense_approved',
            title: 'Expense Approved',
            message: `Your expense for ₹${expenseData.amount} has been approved.`,
            data: { expenseId },
        });

        return { success: true };
    } catch (error) {
        console.error('Error approving expense:', error);
        return { success: false, error: error.message };
    }
};

export const rejectExpense = async (expenseId, rejectedBy, reason) => {
    try {
        const docRef = doc(db, COLLECTIONS.EXPENSES, expenseId);
        await updateDoc(docRef, {
            status: 'rejected',
            rejectedBy,
            rejectedAt: serverTimestamp(),
            rejectionReason: reason,
            updatedAt: serverTimestamp(),
        });

        const expenseDoc = await getDoc(docRef);
        const expenseData = expenseDoc.data();

        // Notify user
        await createNotification({
            userId: expenseData.userId,
            type: 'expense_rejected',
            title: 'Expense Rejected',
            message: reason || 'Your expense has been rejected.',
            data: { expenseId },
        });

        return { success: true };
    } catch (error) {
        console.error('Error rejecting expense:', error);
        return { success: false, error: error.message };
    }
};

export const markExpensePaid = async (expenseId, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.EXPENSES, expenseId);
        const expenseDoc = await getDoc(docRef);
        const expenseData = expenseDoc.data();

        // Process advance adjustment if applicable
        if (expenseData.userId) {
            await processAdvanceAdjustment(expenseData.userId, expenseData.amount, expenseId);
        }

        await updateDoc(docRef, {
            status: 'paid',
            paidAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });

        return { success: true };
    } catch (error) {
        console.error('Error marking expense as paid:', error);
        return { success: false, error: error.message };
    }
};

export const getExpenses = async (filters = {}) => {
    try {
        let constraints = [orderBy('date', 'desc')];

        if (filters.userId) {
            constraints.unshift(where('userId', '==', filters.userId));
        }

        if (filters.status) {
            constraints.unshift(where('status', '==', filters.status));
        }

        if (filters.fromDate && filters.toDate) {
            constraints.unshift(where('date', '>=', filters.fromDate));
            constraints.unshift(where('date', '<=', filters.toDate));
        }

        const q = query(collection(db, COLLECTIONS.EXPENSES), ...constraints);
        const querySnapshot = await getDocs(q);
        const expenses = [];
        querySnapshot.forEach((doc) => {
            expenses.push({ id: doc.id, ...doc.data() });
        });
        return { success: true, data: expenses };
    } catch (error) {
        console.error('Error fetching expenses:', error);
        return { success: false, error: error.message, data: [] };
    }
};

export const deleteExpense = async (id) => {
    try {
        const docRef = doc(db, COLLECTIONS.EXPENSES, id);
        await deleteDoc(docRef);
        return { success: true };
    } catch (error) {
        console.error('Error deleting expense:', error);
        return { success: false, error: error.message };
    }
};

export const getUserExpenses = async (userId) => {
    return getExpenses({ userId });
};

export const getPendingExpenses = async () => {
    return getExpenses({ status: 'submitted' });
};

// ==================== TASKS ====================

export const createTask = async (data, userId) => {
    try {
        const taskData = addAuditFields({
            ...data,
            status: data.status || 'open',
        }, userId);

        const docRef = await addDoc(collection(db, COLLECTIONS.TASKS), taskData);
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error creating task:', error);
        return { success: false, error: error.message };
    }
};

export const getTasks = async (userId = null) => {
    try {
        let constraints = [orderBy('createdAt', 'desc')];

        if (userId) {
            constraints.unshift(where('userId', '==', userId));
        }

        const q = query(collection(db, COLLECTIONS.TASKS), ...constraints);
        const querySnapshot = await getDocs(q);
        const tasks = [];
        querySnapshot.forEach((doc) => {
            tasks.push({ id: doc.id, ...doc.data() });
        });
        return { success: true, data: tasks };
    } catch (error) {
        console.error('Error fetching tasks:', error);
        return { success: false, error: error.message, data: [] };
    }
};

export const updateTask = async (id, data, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.TASKS, id);
        const updateData = addAuditFields(data, userId, true);
        await updateDoc(docRef, updateData);
        return { success: true };
    } catch (error) {
        console.error('Error updating task:', error);
        return { success: false, error: error.message };
    }
};

export const deleteTask = async (id) => {
    try {
        const docRef = doc(db, COLLECTIONS.TASKS, id);
        await deleteDoc(docRef);
        return { success: true };
    } catch (error) {
        console.error('Error deleting task:', error);
        return { success: false, error: error.message };
    }
};

// ==================== TICKETS ====================

export const createTicket = async (data, userId) => {
    try {
        const ticketData = addAuditFields({
            ...data,
            status: 'open',
        }, userId);

        const docRef = await addDoc(collection(db, COLLECTIONS.TICKETS), ticketData);
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error creating ticket:', error);
        return { success: false, error: error.message };
    }
};

export const getTickets = async (userId = null) => {
    try {
        let constraints = [orderBy('createdAt', 'desc')];

        if (userId) {
            constraints.unshift(where('userId', '==', userId));
        }

        const q = query(collection(db, COLLECTIONS.TICKETS), ...constraints);
        const querySnapshot = await getDocs(q);
        const tickets = [];
        querySnapshot.forEach((doc) => {
            tickets.push({ id: doc.id, ...doc.data() });
        });
        return { success: true, data: tickets };
    } catch (error) {
        console.error('Error fetching tickets:', error);
        return { success: false, error: error.message, data: [] };
    }
};

export const updateTicket = async (id, data, userId) => {
    try {
        const docRef = doc(db, COLLECTIONS.TICKETS, id);
        const updateData = addAuditFields(data, userId, true);
        await updateDoc(docRef, updateData);
        return { success: true };
    } catch (error) {
        console.error('Error updating ticket:', error);
        return { success: false, error: error.message };
    }
};

export const deleteTicket = async (id) => {
    try {
        const docRef = doc(db, COLLECTIONS.TICKETS, id);
        await deleteDoc(docRef);
        return { success: true };
    } catch (error) {
        console.error('Error deleting ticket:', error);
        return { success: false, error: error.message };
    }
};

// ==================== ADVANCES ====================

export const createAdvance = async (data, userId) => {
    try {
        const advanceData = addAuditFields({
            ...data,
            adjustedAmount: 0,
            remainingAmount: data.amount,
        }, userId);

        const docRef = await addDoc(collection(db, COLLECTIONS.ADVANCES), advanceData);
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error creating advance:', error);
        return { success: false, error: error.message };
    }
};

export const getAdvances = async (userId = null) => {
    try {
        let q = query(
            collection(db, COLLECTIONS.ADVANCES),
            orderBy('createdAt', 'desc')
        );

        if (userId) {
            q = query(
                collection(db, COLLECTIONS.ADVANCES),
                where('userId', '==', userId),
                orderBy('createdAt', 'desc')
            );
        }

        const querySnapshot = await getDocs(q);
        const advances = [];
        querySnapshot.forEach((doc) => {
            advances.push({ id: doc.id, ...doc.data() });
        });
        return { success: true, data: advances };
    } catch (error) {
        console.error('Error fetching advances:', error);
        return { success: false, error: error.message, data: [] };
    }
};

// Process advance adjustment when expense is paid
const processAdvanceAdjustment = async (userId, expenseAmount, expenseId) => {
    try {
        // Get pending advances for user
        const q = query(
            collection(db, COLLECTIONS.ADVANCES),
            where('userId', '==', userId),
            where('remainingAmount', '>', 0),
            orderBy('createdAt', 'asc')
        );

        const querySnapshot = await getDocs(q);
        let remainingExpense = expenseAmount;
        const adjustedAdvances = [];

        for (const advanceDoc of querySnapshot.docs) {
            if (remainingExpense <= 0) break;

            const advance = advanceDoc.data();
            const adjustmentAmount = Math.min(remainingExpense, advance.remainingAmount);

            // Update advance
            await updateDoc(advanceDoc.ref, {
                adjustedAmount: increment(adjustmentAmount),
                remainingAmount: increment(-adjustmentAmount),
                updatedAt: serverTimestamp(),
            });

            // Create adjustment record
            const adjustmentRef = collection(advanceDoc.ref, 'adjustments');
            await addDoc(adjustmentRef, {
                expenseId,
                amount: adjustmentAmount,
                adjustedAt: serverTimestamp(),
                adjustedBy: userId,
            });

            adjustedAdvances.push(advanceDoc.id);
            remainingExpense -= adjustmentAmount;
        }

        // Update expense with adjustment info
        if (adjustedAdvances.length > 0) {
            const expenseRef = doc(db, COLLECTIONS.EXPENSES, expenseId);
            await updateDoc(expenseRef, {
                advanceAdjusted: expenseAmount - remainingExpense,
                advanceIds: adjustedAdvances,
            });
        }

        return { success: true };
    } catch (error) {
        console.error('Error processing advance adjustment:', error);
        return { success: false, error: error.message };
    }
};

// ==================== NOTIFICATIONS ====================

export const createNotification = async (data) => {
    try {
        const notificationData = {
            ...data,
            isRead: false,
            createdAt: serverTimestamp(),
        };

        const docRef = await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), notificationData);
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error creating notification:', error);
        return { success: false, error: error.message };
    }
};

export const getNotifications = async (userId) => {
    try {
        const q = query(
            collection(db, COLLECTIONS.NOTIFICATIONS),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc')
        );

        const querySnapshot = await getDocs(q);
        const notifications = [];
        querySnapshot.forEach((doc) => {
            notifications.push({ id: doc.id, ...doc.data() });
        });
        return { success: true, data: notifications };
    } catch (error) {
        console.error('Error fetching notifications:', error);
        return { success: false, error: error.message, data: [] };
    }
};

export const markNotificationRead = async (notificationId) => {
    try {
        const docRef = doc(db, COLLECTIONS.NOTIFICATIONS, notificationId);
        await updateDoc(docRef, {
            isRead: true,
            readAt: serverTimestamp(),
        });
        return { success: true };
    } catch (error) {
        console.error('Error marking notification as read:', error);
        return { success: false, error: error.message };
    }
};

// ==================== EXPORTS ====================

export default {
    // Organizations
    createOrganization,
    getOrganizations,
    updateOrganization,
    deleteOrganization,

    // Projects
    createProject,
    getProjects,
    updateProject,
    deleteProject,

    // Users
    getUsers,
    getPendingUsers,
    approveUser,
    rejectUser,
    updateUser,

    // Activities
    createActivity,
    getActivities,
    updateActivity,
    deleteActivity,

    // Categories
    createCategory,
    getCategories,
    updateCategory,
    deleteCategory,

    // Currency
    createCurrency,
    getCurrencies,
    updateCurrency,
    deleteCurrency,

    // Expenses
    createExpense,
    submitExpense,
    approveExpense,
    rejectExpense,
    markExpensePaid,
    getExpenses,

    // Advances
    createAdvance,
    getAdvances,

    // Notifications
    createNotification,
    getNotifications,
    markNotificationRead,
};
