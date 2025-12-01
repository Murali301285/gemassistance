import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import Card from '../../components/Card';
import { COLORS, FONTS, SPACING, SIZES } from '../../constants/theme';
import { getUsers, getPendingUsers, approveUser, rejectUser, deleteUser } from '../../services/masterDataService';
import { useAuth } from '../../contexts/AuthContext';

const UserManagementScreen = ({ navigation }) => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('all'); // 'all' or 'pending'
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            let result;
            if (activeTab === 'pending') {
                result = await getPendingUsers();
            } else {
                result = await getUsers(true); // true to include disabled users
            }

            if (result.success) {
                setUsers(result.data);
            } else {
                Alert.alert('Error', 'Failed to load users');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'An unexpected error occurred');
        }
        setLoading(false);
    };

    const handleApprove = async (userId, userName) => {
        Alert.alert(
            'Confirm Approval',
            `Are you sure you want to approve ${userName}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Approve',
                    onPress: async () => {
                        setLoading(true);
                        const result = await approveUser(userId, user.uid);
                        if (result.success) {
                            Alert.alert('Success', 'User approved successfully');
                            fetchData();
                        } else {
                            Alert.alert('Error', result.error || 'Failed to approve user');
                        }
                        setLoading(false);
                    }
                }
            ]
        );
    };

    const handleReject = async (userId, userName) => {
        Alert.alert(
            'Confirm Rejection',
            `Are you sure you want to reject ${userName}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Reject',
                    style: 'destructive',
                    onPress: async () => {
                        setLoading(true);
                        const result = await rejectUser(userId, user.uid, 'Admin rejected');
                        if (result.success) {
                            Alert.alert('Success', 'User rejected successfully');
                            fetchData();
                        } else {
                            Alert.alert('Error', result.error || 'Failed to reject user');
                        }
                        setLoading(false);
                    }
                }
            ]
        );
    };

    const handleDelete = async (userId, userName) => {
        Alert.alert(
            'Confirm Delete',
            `Are you sure you want to delete ${userName}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        setLoading(true);
                        const result = await deleteUser(userId);
                        if (result.success) {
                            Alert.alert('Success', 'User deleted successfully');
                            fetchData();
                        } else {
                            Alert.alert('Error', result.error || 'Failed to delete user');
                        }
                        setLoading(false);
                    }
                }
            ]
        );
    };

    const renderUserItem = ({ item }) => (
        <Card style={styles.userCard}>
            <View style={styles.userInfo}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {item.firstName?.[0]}{item.lastName?.[0]}
                    </Text>
                </View>
                <View style={styles.userDetails}>
                    <Text style={styles.userName}>{item.firstName} {item.lastName}</Text>
                    <Text style={styles.userEmail}>{item.email}</Text>
                    <View style={styles.badges}>
                        <View style={[styles.badge, { backgroundColor: item.role === 'admin' ? COLORS.primary + '20' : COLORS.secondary + '20' }]}>
                            <Text style={[styles.badgeText, { color: item.role === 'admin' ? COLORS.primary : COLORS.secondary }]}>
                                {item.role?.toUpperCase()}
                            </Text>
                        </View>
                        {!item.isApproved && (
                            <View style={[styles.badge, { backgroundColor: COLORS.warning + '20' }]}>
                                <Text style={[styles.badgeText, { color: COLORS.warning }]}>PENDING</Text>
                            </View>
                        )}
                        {item.isDisabled && (
                            <View style={[styles.badge, { backgroundColor: COLORS.error + '20' }]}>
                                <Text style={[styles.badgeText, { color: COLORS.error }]}>DISABLED</Text>
                            </View>
                        )}
                    </View>
                </View>
            </View>

            <View style={styles.actions}>
                {!item.isApproved && (
                    <>
                        <TouchableOpacity
                            style={[styles.actionButton, styles.approveButton]}
                            onPress={() => handleApprove(item.id, item.firstName)}
                        >
                            <Ionicons name="checkmark" size={18} color={COLORS.white} />
                            <Text style={styles.actionText}>Approve</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionButton, styles.rejectButton]}
                            onPress={() => handleReject(item.id, item.firstName)}
                        >
                            <Ionicons name="close" size={18} color={COLORS.white} />
                            <Text style={styles.actionText}>Reject</Text>
                        </TouchableOpacity>
                    </>
                )}

                {item.isApproved && (
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => handleDelete(item.id, item.firstName)}
                    >
                        <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                    </TouchableOpacity>
                )}
            </View>
        </Card>
    );

    return (
        <View style={styles.container}>
            <Header
                title="User Management"
                showBack={true}
                onBackPress={() => navigation.goBack()}
            />

            <View style={styles.tabs}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'all' && styles.activeTab]}
                    onPress={() => setActiveTab('all')}
                >
                    <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>All Users</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'pending' && styles.activeTab]}
                    onPress={() => setActiveTab('pending')}
                >
                    <Text style={[styles.tabText, activeTab === 'pending' && styles.activeTabText]}>Pending Approval</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={users}
                    keyExtractor={item => item.id}
                    renderItem={renderUserItem}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>No users found</Text>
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
    tabs: {
        flexDirection: 'row',
        padding: SPACING.md,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    tab: {
        flex: 1,
        paddingVertical: SPACING.sm,
        alignItems: 'center',
        borderRadius: SIZES.radiusSM,
    },
    activeTab: {
        backgroundColor: COLORS.primary + '10',
    },
    tabText: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightMedium,
        color: COLORS.textSecondary,
    },
    activeTabText: {
        color: COLORS.primary,
        fontWeight: FONTS.weightBold,
    },
    listContent: {
        padding: SPACING.md,
    },
    userCard: {
        marginBottom: SPACING.md,
        padding: SPACING.md,
    },
    userInfo: {
        flexDirection: 'row',
        marginBottom: SPACING.md,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: SIZES.radiusFull,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: SPACING.md,
    },
    avatarText: {
        color: COLORS.white,
        fontSize: FONTS.h4,
        fontWeight: FONTS.weightBold,
    },
    userDetails: {
        flex: 1,
    },
    userName: {
        fontSize: FONTS.h5,
        fontWeight: FONTS.weightSemiBold,
        color: COLORS.textPrimary,
    },
    userEmail: {
        fontSize: FONTS.bodySmall,
        color: COLORS.textSecondary,
        marginBottom: SPACING.xs,
    },
    badges: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SPACING.xs,
    },
    badge: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 2,
        borderRadius: SIZES.radiusXS,
    },
    badgeText: {
        fontSize: FONTS.tiny,
        fontWeight: FONTS.weightBold,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: SPACING.sm,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderLight,
        paddingTop: SPACING.sm,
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
    iconButton: {
        padding: SPACING.xs,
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

export default UserManagementScreen;
