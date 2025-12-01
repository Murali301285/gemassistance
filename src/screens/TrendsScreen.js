import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import Card from '../components/Card';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../constants/theme';

const TrendsScreen = ({ navigation }) => {
    const { user, isAdmin } = useAuth();

    const stats = [
        {
            id: 'expenses',
            title: 'Total Expenses',
            value: '₹45,230',
            change: '+12%',
            changeType: 'increase',
            icon: 'wallet',
            color: COLORS.primary,
            bgColor: COLORS.orangeOverlay,
        },
        {
            id: 'tasks',
            title: 'Tasks Completed',
            value: '24',
            change: '+8',
            changeType: 'increase',
            icon: 'checkmark-done',
            color: COLORS.success,
            bgColor: 'rgba(76, 175, 80, 0.1)',
        },
        {
            id: 'tickets',
            title: 'Open Tickets',
            value: '5',
            change: '-2',
            changeType: 'decrease',
            icon: 'ticket',
            color: COLORS.info,
            bgColor: 'rgba(33, 150, 243, 0.1)',
        },
        {
            id: 'hours',
            title: 'Hours Logged',
            value: '156',
            change: '+24h',
            changeType: 'increase',
            icon: 'time',
            color: COLORS.warning,
            bgColor: 'rgba(255, 193, 7, 0.1)',
        },
    ];

    const quickActions = [
        {
            id: 'assist',
            title: 'Assist',
            subtitle: 'Chat with AI',
            icon: 'chatbubbles',
            color: COLORS.primary,
            route: 'Assist',
        },
        {
            id: 'expense',
            title: 'Add Expense',
            subtitle: 'Log new expense',
            icon: 'add-circle',
            color: COLORS.success,
            route: 'Expenses',
        },
        {
            id: 'task',
            title: 'Add Task',
            subtitle: 'Log work hours',
            icon: 'clipboard',
            color: COLORS.info,
            route: 'Tasks',
        },
        {
            id: 'ticket',
            title: 'Create Ticket',
            subtitle: 'Raise support',
            icon: 'help-circle',
            color: COLORS.warning,
            route: 'Tickets',
        },
    ];

    return (
        <View style={styles.container}>
            <Header
                title="Trends"
                showMenu={true}
                onMenuPress={() => navigation.openDrawer()}
                rightIcon="notifications-outline"
                onRightPress={() => { }}
            />

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Welcome Section */}
                <View style={styles.welcomeSection}>
                    <Text style={styles.welcomeText}>Welcome back,</Text>
                    <Text style={styles.userName}>{user?.name}!</Text>
                    <Text style={styles.userRole}>
                        {isAdmin() ? '👑 Administrator' : '👤 Team Member'}
                    </Text>
                </View>

                {/* Statistics Cards */}
                <View style={styles.statsContainer}>
                    {stats.map((stat) => (
                        <Card key={stat.id} style={styles.statCard} variant="elevated">
                            <View style={[styles.statIconContainer, { backgroundColor: stat.bgColor }]}>
                                <Ionicons name={stat.icon} size={24} color={stat.color} />
                            </View>
                            <View style={styles.statInfo}>
                                <Text style={styles.statValue}>{stat.value}</Text>
                                <Text style={styles.statTitle}>{stat.title}</Text>
                                <View style={styles.statChange}>
                                    <Ionicons
                                        name={stat.changeType === 'increase' ? 'trending-up' : 'trending-down'}
                                        size={14}
                                        color={stat.changeType === 'increase' ? COLORS.success : COLORS.error}
                                    />
                                    <Text style={[
                                        styles.statChangeText,
                                        { color: stat.changeType === 'increase' ? COLORS.success : COLORS.error }
                                    ]}>
                                        {stat.change} this month
                                    </Text>
                                </View>
                            </View>
                        </Card>
                    ))}
                </View>

                {/* Quick Actions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Quick Actions</Text>
                    <View style={styles.actionGrid}>
                        {quickActions.map((action) => (
                            <TouchableOpacity
                                key={action.id}
                                style={styles.actionCard}
                                onPress={() => navigation.navigate(action.route)}
                                activeOpacity={0.8}
                            >
                                <View style={[styles.actionIcon, { backgroundColor: `${action.color}20` }]}>
                                    <Ionicons name={action.icon} size={28} color={action.color} />
                                </View>
                                <Text style={styles.actionTitle}>{action.title}</Text>
                                <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Recent Activity */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent Activity</Text>
                        <TouchableOpacity>
                            <Text style={styles.seeAll}>See All</Text>
                        </TouchableOpacity>
                    </View>

                    <Card>
                        <View style={styles.activityItem}>
                            <View style={[styles.activityIcon, { backgroundColor: COLORS.orangeOverlay }]}>
                                <Ionicons name="wallet" size={20} color={COLORS.primary} />
                            </View>
                            <View style={styles.activityInfo}>
                                <Text style={styles.activityTitle}>Expense Added</Text>
                                <Text style={styles.activityDesc}>Travel - ₹1,200</Text>
                            </View>
                            <Text style={styles.activityTime}>2h ago</Text>
                        </View>
                    </Card>

                    <Card>
                        <View style={styles.activityItem}>
                            <View style={[styles.activityIcon, { backgroundColor: 'rgba(76, 175, 80, 0.1)' }]}>
                                <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                            </View>
                            <View style={styles.activityInfo}>
                                <Text style={styles.activityTitle}>Task Completed</Text>
                                <Text style={styles.activityDesc}>Website Redesign - 3.5 hrs</Text>
                            </View>
                            <Text style={styles.activityTime}>5h ago</Text>
                        </View>
                    </Card>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        flex: 1,
        padding: SPACING.md,
    },
    welcomeSection: {
        marginBottom: SPACING.lg,
    },
    welcomeText: {
        fontSize: FONTS.body,
        color: COLORS.textSecondary,
    },
    userName: {
        fontSize: FONTS.h2,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
        marginTop: SPACING.xs,
    },
    userRole: {
        fontSize: FONTS.bodySmall,
        color: COLORS.primary,
        marginTop: SPACING.xs,
    },
    statsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -SPACING.xs,
    },
    statCard: {
        width: '48%',
        marginHorizontal: '1%',
        marginBottom: SPACING.md,
        padding: SPACING.md,
    },
    statIconContainer: {
        width: 48,
        height: 48,
        borderRadius: SIZES.radiusMD,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.sm,
    },
    statInfo: {
        marginTop: SPACING.xs,
    },
    statValue: {
        fontSize: FONTS.h4,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
    },
    statTitle: {
        fontSize: FONTS.caption,
        color: COLORS.textSecondary,
        marginTop: SPACING.xs,
    },
    statChange: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: SPACING.xs,
    },
    statChangeText: {
        fontSize: FONTS.tiny,
        marginLeft: SPACING.xs,
    },
    section: {
        marginTop: SPACING.md,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    sectionTitle: {
        fontSize: FONTS.h5,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
    },
    seeAll: {
        fontSize: FONTS.bodySmall,
        color: COLORS.primary,
        fontWeight: FONTS.weightMedium,
    },
    actionGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -SPACING.xs,
    },
    actionCard: {
        width: '48%',
        marginHorizontal: '1%',
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusMD,
        padding: SPACING.md,
        marginBottom: SPACING.md,
        alignItems: 'center',
        ...SHADOWS.small,
    },
    actionIcon: {
        width: 60,
        height: 60,
        borderRadius: SIZES.radiusFull,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.sm,
    },
    actionTitle: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightSemiBold,
        color: COLORS.textPrimary,
        textAlign: 'center',
    },
    actionSubtitle: {
        fontSize: FONTS.caption,
        color: COLORS.textSecondary,
        marginTop: SPACING.xs,
        textAlign: 'center',
    },
    activityItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    activityIcon: {
        width: 40,
        height: 40,
        borderRadius: SIZES.radiusFull,
        alignItems: 'center',
        justifyContent: 'center',
    },
    activityInfo: {
        flex: 1,
        marginLeft: SPACING.md,
    },
    activityTitle: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightMedium,
        color: COLORS.textPrimary,
    },
    activityDesc: {
        fontSize: FONTS.bodySmall,
        color: COLORS.textSecondary,
        marginTop: SPACING.xs,
    },
    activityTime: {
        fontSize: FONTS.caption,
        color: COLORS.textLight,
    },
});

export default TrendsScreen;
