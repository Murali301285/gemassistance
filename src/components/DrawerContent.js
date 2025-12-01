import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { COLORS, FONTS, SPACING, SIZES } from '../constants/theme';

const DrawerContent = ({ navigation }) => {
    const { user, logout, isAdmin } = useAuth();
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const handleLogout = () => {
        setShowLogoutModal(true);
    };

    const confirmLogout = async () => {
        setShowLogoutModal(false);
        const result = await logout();
        if (!result.success) {
            alert('Failed to logout: ' + (result.error || 'Unknown error'));
        }
    };

    const menuItems = [
        { id: 'assist', title: 'Assist', icon: 'chatbubbles', route: 'Assist', adminOnly: false },
        { id: 'trends', title: 'Trends', icon: 'trending-up', route: 'Trends', adminOnly: false },
        { id: 'expenses', title: 'Expenses', icon: 'wallet', route: 'Expenses', adminOnly: false },
        { id: 'advances', title: 'Advances', icon: 'cash-outline', route: 'AdvancesScreen', adminOnly: false },
        { id: 'tasks', title: 'Tasks', icon: 'clipboard', route: 'Tasks', adminOnly: false },
        { id: 'tickets', title: 'Tickets', icon: 'ticket', route: 'Tickets', adminOnly: false },
        { id: 'reports', title: 'Reports', icon: 'bar-chart', route: 'Reports', adminOnly: false },
        { id: 'admin', title: 'Admin Masters', icon: 'shield-checkmark', route: 'Admin', adminOnly: true },
    ];

    const filteredMenuItems = menuItems.filter(item =>
        !item.adminOnly || (item.adminOnly && isAdmin())
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.logoContainer}>
                    <View style={styles.logoCircle}>
                        <Ionicons name="chatbubbles" size={32} color={COLORS.white} />
                    </View>
                    <View style={styles.headerInfo}>
                        <Text style={styles.appName}>Gem Assistant</Text>
                        <Text style={styles.headerSubtitle}>Business Operations</Text>
                    </View>
                </View>
            </View>

            {/* User Profile */}
            <View style={styles.profileSection}>
                <View style={styles.profileAvatar}>
                    <Ionicons name="person" size={24} color={COLORS.white} />
                </View>
                <View style={styles.profileInfo}>
                    <Text style={styles.profileName}>{user?.name}</Text>
                    <Text style={styles.profileEmail}>{user?.email}</Text>
                    <View style={styles.roleBadge}>
                        <Ionicons
                            name={isAdmin() ? "shield-checkmark" : "person"}
                            size={12}
                            color={isAdmin() ? COLORS.primary : COLORS.info}
                        />
                        <Text style={[styles.roleText, { color: isAdmin() ? COLORS.primary : COLORS.info }]}>
                            {isAdmin() ? 'Administrator' : 'Standard User'}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Menu Items */}
            <View style={styles.menuSection}>
                {filteredMenuItems.map((item) => (
                    <TouchableOpacity
                        key={item.id}
                        style={styles.menuItem}
                        onPress={() => navigation.navigate(item.route)}
                        activeOpacity={0.7}
                    >
                        <View style={styles.menuIconContainer}>
                            <Ionicons name={item.icon} size={22} color={COLORS.primary} />
                        </View>
                        <Text style={styles.menuTitle}>{item.title}</Text>
                        <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
                    </TouchableOpacity>
                ))}
            </View>

            {/* Footer with Logout */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={handleLogout}
                    activeOpacity={0.7}
                >
                    <Ionicons name="log-out" size={24} color="#FF6B00" />
                    <Text style={{ color: '#FF6B00', fontSize: 18, fontWeight: '600', marginLeft: 8 }}>
                        Logout
                    </Text>
                </TouchableOpacity>
                <Text style={styles.version}>Silotech © 2025</Text>
            </View>

            {/* Logout Modal */}
            <Modal
                visible={showLogoutModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowLogoutModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalIcon}>
                            <Ionicons name="log-out" size={40} color={COLORS.error} />
                        </View>
                        <Text style={styles.modalTitle}>Logout</Text>
                        <Text style={styles.modalMessage}>Are you sure you want to logout?</Text>
                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => setShowLogoutModal(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.confirmButton]}
                                onPress={confirmLogout}
                            >
                                <Text style={styles.confirmButtonText}>Logout</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    header: {
        backgroundColor: COLORS.primary,
        paddingTop: SPACING.xl,
        paddingBottom: SPACING.lg,
        paddingHorizontal: SPACING.lg,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoCircle: {
        width: 56,
        height: 56,
        borderRadius: SIZES.radiusFull,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerInfo: {
        marginLeft: SPACING.md,
    },
    appName: {
        fontSize: FONTS.h4,
        fontWeight: FONTS.weightBold,
        color: COLORS.white,
    },
    headerSubtitle: {
        fontSize: FONTS.caption,
        color: 'rgba(255, 255, 255, 0.8)',
        marginTop: SPACING.xs,
    },
    profileSection: {
        flexDirection: 'row',
        padding: SPACING.lg,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    profileAvatar: {
        width: 48,
        height: 48,
        borderRadius: SIZES.radiusFull,
        backgroundColor: COLORS.gray600,
        alignItems: 'center',
        justifyContent: 'center',
    },
    profileInfo: {
        flex: 1,
        marginLeft: SPACING.md,
    },
    profileName: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightSemiBold,
        color: COLORS.textPrimary,
    },
    profileEmail: {
        fontSize: FONTS.caption,
        color: COLORS.textSecondary,
        marginTop: SPACING.xs,
    },
    roleBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: SPACING.xs,
        gap: SPACING.xs,
    },
    roleText: {
        fontSize: FONTS.tiny,
        fontWeight: FONTS.weightMedium,
    },
    menuSection: {
        flex: 1,
        paddingTop: SPACING.md,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.lg,
    },
    menuIconContainer: {
        width: 40,
        height: 40,
        borderRadius: SIZES.radiusSM,
        backgroundColor: COLORS.orangeOverlay,
        alignItems: 'center',
        justifyContent: 'center',
    },
    menuTitle: {
        flex: 1,
        fontSize: FONTS.body,
        fontWeight: FONTS.weightMedium,
        color: COLORS.textPrimary,
        marginLeft: SPACING.md,
    },
    footer: {
        padding: SPACING.lg,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: SPACING.md,
    },
    version: {
        fontSize: FONTS.caption,
        color: COLORS.textLight,
        textAlign: 'center',
        marginTop: SPACING.sm,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: SPACING.lg,
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusLG,
        padding: SPACING.xl,
        width: '100%',
        maxWidth: 400,
        alignItems: 'center',
    },
    modalIcon: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#FFE5E5',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.md,
    },
    modalTitle: {
        fontSize: FONTS.h4,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
        marginBottom: SPACING.sm,
    },
    modalMessage: {
        fontSize: FONTS.body,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginBottom: SPACING.lg,
    },
    modalButtons: {
        flexDirection: 'row',
        gap: SPACING.md,
        width: '100%',
    },
    modalButton: {
        flex: 1,
        paddingVertical: SPACING.md,
        borderRadius: SIZES.radiusSM,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: COLORS.gray200,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    cancelButtonText: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightSemiBold,
        color: COLORS.textSecondary,
    },
    confirmButton: {
        backgroundColor: COLORS.error,
    },
    confirmButtonText: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightSemiBold,
        color: COLORS.white,
    },
});

export default DrawerContent;
