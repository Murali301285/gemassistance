import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';
import Card from '../components/Card';
import { COLORS, FONTS, SPACING, SIZES } from '../constants/theme';
import { getPendingExpenses, approveExpense, rejectExpense } from '../services/masterDataService';
import { useAuth } from '../contexts/AuthContext';

const formatIndianCurrency = (amount) => {
    if (!amount) return '0.00';
    const num = parseFloat(amount).toFixed(2);
    const [integer, decimal] = num.split('.');
    let lastThree = integer.substring(integer.length - 3);
    const otherNumbers = integer.substring(0, integer.length - 3);
    if (otherNumbers !== '') lastThree = ',' + lastThree;
    return otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + lastThree + '.' + decimal;
};

const ExpenseApprovalScreen = ({ navigation }) => {
    const { user } = useAuth();
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const result = await getPendingExpenses();
            if (result.success) {
                setExpenses(result.data);
            } else {
                Alert.alert('Error', 'Failed to load pending expenses');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'An unexpected error occurred');
        }
        setLoading(false);
    };

    const handleApprove = async (item) => {
        Alert.alert(
            'Confirm Approval',
            `Approve expense of ₹${item.amount}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Approve',
                    onPress: async () => {
                        setLoading(true);
                        const result = await approveExpense(item.id, user.uid);
                        if (result.success) {
                            Alert.alert('Success', 'Expense approved successfully');
                            fetchData();
                        } else {
                            Alert.alert('Error', result.error || 'Failed to approve expense');
                        }
                        setLoading(false);
                    }
                }
            ]
        );
    };

    const handleReject = async (item) => {
        Alert.alert(
            'Confirm Rejection',
            `Reject expense of ₹${item.amount}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Reject',
                    style: 'destructive',
                    onPress: async () => {
                        setLoading(true);
                        const result = await rejectExpense(item.id, user.uid, 'Manager rejected');
                        if (result.success) {
                            Alert.alert('Success', 'Expense rejected successfully');
                            fetchData();
                        } else {
                            Alert.alert('Error', result.error || 'Failed to reject expense');
                        }
                        setLoading(false);
                    }
                }
            ]
        );
    };

    const renderItem = ({ item }) => (
        <Card style={styles.card}>
            <View style={styles.header}>
                <View style={styles.userInfo}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>U</Text>
                    </View>
                    <View>
                        <Text style={styles.userName}>User ID: {item.userId}</Text>
                        <Text style={styles.date}>{item.date}</Text>
                    </View>
                </View>
                <Text style={styles.amount}>₹{formatIndianCurrency(item.amount)}</Text>
            </View>

            <View style={styles.details}>
                <View style={styles.row}>
                    <Text style={styles.label}>Category:</Text>
                    <Text style={styles.value}>{item.categoryName || 'Uncategorized'}</Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.label}>Project:</Text>
                    <Text style={styles.value}>{item.projectName || 'N/A'}</Text>
                </View>
                {item.remarks && (
                    <View style={styles.remarksContainer}>
                        <Text style={styles.label}>Remarks:</Text>
                        <Text style={styles.remarks}>{item.remarks}</Text>
                    </View>
                )}
            </View>

            <View style={styles.actions}>
                {item.fileUrl && (
                    <TouchableOpacity style={styles.docButton}>
                        <Ionicons name="document-text-outline" size={20} color={COLORS.primary} />
                        <Text style={styles.docText}>View Receipt</Text>
                    </TouchableOpacity>
                )}
                <View style={styles.actionButtons}>
                    <TouchableOpacity
                        style={[styles.actionButton, styles.rejectButton]}
                        onPress={() => handleReject(item)}
                    >
                        <Ionicons name="close" size={20} color={COLORS.white} />
                        <Text style={styles.actionText}>Reject</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.actionButton, styles.approveButton]}
                        onPress={() => handleApprove(item)}
                    >
                        <Ionicons name="checkmark" size={20} color={COLORS.white} />
                        <Text style={styles.actionText}>Approve</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Card>
    );

    return (
        <View style={styles.container}>
            <Header
                title="Expense Approvals"
                showBack={true}
                onBackPress={() => navigation.goBack()}
            />

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={expenses}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>No pending approvals</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    listContent: {
        padding: SPACING.md,
    },
    card: {
        marginBottom: SPACING.md,
        padding: SPACING.md,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: SPACING.md,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: SIZES.radiusFull,
        backgroundColor: COLORS.primary + '20',
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        color: COLORS.primary,
        fontWeight: 'bold',
    },
    userName: {
        fontSize: FONTS.bodySmall,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
    },
    date: {
        fontSize: FONTS.caption,
        color: COLORS.textSecondary,
    },
    amount: {
        fontSize: FONTS.h4,
        fontWeight: FONTS.weightBold,
        color: COLORS.primary,
    },
    details: {
        backgroundColor: COLORS.background,
        padding: SPACING.sm,
        borderRadius: SIZES.radiusSM,
        marginBottom: SPACING.md,
    },
    row: {
        flexDirection: 'row',
        marginBottom: 4,
    },
    label: {
        fontSize: FONTS.caption,
        color: COLORS.textSecondary,
        width: 70,
    },
    value: {
        fontSize: FONTS.caption,
        color: COLORS.textPrimary,
        fontWeight: FONTS.weightMedium,
        flex: 1,
    },
    remarksContainer: {
        marginTop: 4,
    },
    remarks: {
        fontSize: FONTS.caption,
        color: COLORS.textPrimary,
        fontStyle: 'italic',
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    docButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    docText: {
        fontSize: FONTS.caption,
        color: COLORS.primary,
        fontWeight: FONTS.weightMedium,
    },
    actionButtons: {
        flexDirection: 'row',
        gap: SPACING.sm,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.xs,
        borderRadius: SIZES.radiusSM,
        gap: 4,
    },
    approveButton: {
        backgroundColor: COLORS.success,
    },
    rejectButton: {
        backgroundColor: COLORS.error,
    },
    actionText: {
        color: COLORS.white,
        fontSize: FONTS.caption,
        fontWeight: FONTS.weightBold,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: SPACING.xl,
    },
    emptyText: {
        color: COLORS.textSecondary,
        fontSize: FONTS.body,
    },
});

export default ExpenseApprovalScreen;
