import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';
import Card from '../components/Card';
import Input from '../components/Input';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../constants/theme';
import {
    getOrganizations,
    deleteOrganization,
    getProjects,
    deleteProject,
    getUsers,
    deleteUser,
    getActivities,
    deleteActivity,
    getTicketTypes,
    deleteTicketType,
    getCategories,
    deleteCategory,
    getCurrencies,
    deleteCurrency
} from '../services/masterDataService';

const AdminScreen = ({ navigation }) => {
    const [activeModule, setActiveModule] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);

    // Initial state for admin modules
    const [adminModules, setAdminModules] = useState([
        {
            id: 'users',
            title: 'User Management',
            description: 'Manage users and permissions',
            icon: 'people',
            color: COLORS.primary,
            data: [],
            count: 0,
        },
        {
            id: 'organizations',
            title: 'Organizations',
            description: 'Manage company organizations',
            icon: 'business',
            color: COLORS.info,
            data: [],
            count: 0,
        },
        {
            id: 'projects',
            title: 'Projects',
            description: 'Manage active projects',
            icon: 'folder',
            color: COLORS.success,
            data: [],
            count: 0,
        },
        {
            id: 'categories',
            title: 'Expense Categories',
            description: 'Manage expense categories',
            icon: 'pricetag',
            color: COLORS.warning,
            data: [],
            count: 0,
        },
        {
            id: 'currency',
            title: 'Currencies',
            description: 'Manage supported currencies',
            icon: 'cash',
            color: COLORS.secondary,
            data: [],
            count: 0,
        },
        {
            id: 'activities',
            title: 'Activities',
            description: 'Manage task activities',
            icon: 'list',
            color: COLORS.purple,
            data: [],
            count: 0,
        },
        {
            id: 'ticket_types',
            title: 'Ticket Types',
            description: 'Manage support ticket categories',
            icon: 'ticket',
            color: COLORS.error,
            data: [],
            count: 0,
        },
        {
            id: 'seed_data',
            title: 'Seed Data',
            description: 'Populate database with sample data',
            icon: 'cloud-upload',
            color: COLORS.teal,
            isAction: true,
        },
    ]);

    useEffect(() => {
        if (activeModule) {
            loadModuleData(activeModule.id);
        }
    }, [activeModule]);

    const loadModuleData = async (moduleId) => {
        setLoading(true);
        let result = { success: false, data: [] };

        try {
            switch (moduleId) {
                case 'organizations':
                    result = await getOrganizations();
                    break;
                case 'projects':
                    result = await getProjects();
                    break;
                case 'users':
                    result = await getUsers();
                    break;
                case 'activities':
                    result = await getActivities();
                    break;
                case 'ticket_types':
                    result = await getTicketTypes();
                    break;
                case 'categories':
                    result = await getCategories();
                    break;
                case 'currency':
                    result = await getCurrencies();
                    break;
                default:
                    result = { success: true, data: [] };
            }

            if (result.success) {
                setAdminModules(prev => prev.map(m =>
                    m.id === moduleId
                        ? { ...m, data: result.data, count: result.data.length }
                        : m
                ));

                // Also update the active module data to reflect changes immediately
                if (activeModule && activeModule.id === moduleId) {
                    setActiveModule(prev => ({
                        ...prev,
                        data: result.data,
                        count: result.data.length
                    }));
                }
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to load data');
            console.error(error);
        }
        setLoading(false);
    };

    const handleDelete = async (moduleId, itemId, itemName) => {
        Alert.alert(
            'Confirm Delete',
            `Are you sure you want to delete "${itemName}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        setLoading(true);
                        let result;

                        switch (moduleId) {
                            case 'organizations':
                                result = await deleteOrganization(itemId);
                                break;
                            case 'projects':
                                result = await deleteProject(itemId);
                                break;
                            case 'users':
                                result = await deleteUser(itemId);
                                break;
                            case 'activities':
                                result = await deleteActivity(itemId);
                                break;
                            case 'ticket_types':
                                result = await deleteTicketType(itemId);
                                break;
                            case 'categories':
                                result = await deleteCategory(itemId);
                                break;
                            case 'currency':
                                result = await deleteCurrency(itemId);
                                break;
                        }

                        if (result && result.success) {
                            Alert.alert('Success', 'Item deleted successfully');
                            loadModuleData(moduleId);
                        } else {
                            Alert.alert('Error', result?.error || 'Failed to delete item');
                        }
                        setLoading(false);
                    }
                }
            ]
        );
    };

    const handleEdit = (item) => {
        switch (activeModule.id) {
            case 'organizations':
                navigation.navigate('OrganizationForm', { mode: 'edit', data: item });
                break;
            case 'projects':
                navigation.navigate('ProjectForm', { mode: 'edit', data: item });
                break;
            case 'categories':
                navigation.navigate('CategoryForm', { mode: 'edit', data: item });
                break;
            case 'currency':
                navigation.navigate('CurrencyForm', { mode: 'edit', data: item });
                break;
            // Add other cases as forms are created
            default:
                Alert.alert('Info', 'Edit functionality coming soon for this module');
        }
    };

    const handleAdd = () => {
        switch (activeModule.id) {
            case 'organizations':
                navigation.navigate('OrganizationForm', { mode: 'add' });
                break;
            case 'projects':
                navigation.navigate('ProjectForm', { mode: 'add' });
                break;
            case 'categories':
                navigation.navigate('CategoryForm', { mode: 'add' });
                break;
            case 'currency':
                navigation.navigate('CurrencyForm', { mode: 'add' });
                break;
            // Add other cases as forms are created
            default:
                Alert.alert('Info', 'Add functionality coming soon for this module');
        }
    };

    const renderModuleList = () => (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>System Administration</Text>
                <Text style={styles.sectionDescription}>
                    Manage master data and system settings
                </Text>
            </View>

            <View style={styles.modulesGrid}>
                {adminModules.map((module) => (
                    <Card
                        key={module.id}
                        style={styles.moduleCard}
                        onPress={() => {
                            if (module.id === 'users') {
                                navigation.navigate('UserManagementScreen');
                            } else if (module.id === 'seed_data') {
                                navigation.navigate('SeedDataScreen');
                            } else {
                                setActiveModule(module);
                            }
                        }}
                    >
                        <View style={[styles.moduleIcon, { backgroundColor: `${module.color}20` }]}>
                            <Ionicons name={module.icon} size={28} color={module.color} />
                        </View>
                        <View style={styles.moduleInfo}>
                            <Text style={styles.moduleTitle}>{module.title}</Text>
                            <Text style={styles.moduleDescription}>{module.description}</Text>
                            <View style={styles.moduleFooter}>
                                {!module.isAction && (
                                    <View style={[styles.countBadge, { backgroundColor: `${module.color}20` }]}>
                                        <Text style={[styles.countText, { color: module.color }]}>
                                            {module.count} records
                                        </Text>
                                    </View>
                                )}
                                {module.isAction && (
                                    <View style={[styles.countBadge, { backgroundColor: `${module.color}20` }]}>
                                        <Text style={[styles.countText, { color: module.color }]}>
                                            Action
                                        </Text>
                                    </View>
                                )}
                                <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
                            </View>
                        </View>
                    </Card>
                ))}
            </View>
        </ScrollView>
    );

    const renderDetailView = () => {
        if (!activeModule) return null;

        const filteredData = activeModule.data?.filter(item =>
            item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.code?.toLowerCase().includes(searchQuery.toLowerCase())
        ) || [];

        return (
            <View style={styles.detailContainer}>
                <View style={styles.detailHeader}>
                    <TouchableOpacity
                        onPress={() => {
                            setActiveModule(null);
                            setSearchQuery('');
                        }}
                        style={styles.backButton}
                    >
                        <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
                    </TouchableOpacity>
                    <Text style={styles.detailTitle}>{activeModule.title}</Text>
                </View>

                <View style={styles.searchContainer}>
                    <Input
                        placeholder="Search records..."
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        icon="search"
                        style={{ marginBottom: 0 }}
                    />
                </View>

                {loading && !filteredData.length ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                    </View>
                ) : (
                    <FlatList
                        data={filteredData}
                        keyExtractor={item => item.id}
                        renderItem={({ item }) => (
                            <Card style={styles.recordCard}>
                                <View style={styles.recordHeader}>
                                    <Text style={styles.recordTitle}>{item.name}</Text>
                                    {item.code && (
                                        <View style={styles.codeBadge}>
                                            <Text style={styles.codeText}>{item.code}</Text>
                                        </View>
                                    )}
                                </View>
                                {item.description && (
                                    <Text style={styles.recordDescription} numberOfLines={2}>
                                        {item.description}
                                    </Text>
                                )}
                                {item.symbol && (
                                    <Text style={styles.recordDescription}>Symbol: {item.symbol}</Text>
                                )}
                                <View style={styles.recordActions}>
                                    <TouchableOpacity
                                        style={styles.actionButton}
                                        onPress={() => handleEdit(item)}
                                    >
                                        <Ionicons name="create-outline" size={20} color={COLORS.info} />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.actionButton}
                                        onPress={() => handleDelete(activeModule.id, item.id, item.name)}
                                    >
                                        <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                                    </TouchableOpacity>
                                </View>
                            </Card>
                        )}
                        contentContainerStyle={styles.listContent}
                        ListEmptyComponent={
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyText}>No records found</Text>
                            </View>
                        }
                    />
                )}

                <View style={styles.fabContainer}>
                    <TouchableOpacity
                        style={[styles.fab, { backgroundColor: activeModule.color }]}
                        onPress={handleAdd}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="add" size={28} color={COLORS.white} />
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <Header
                title="Admin Masters"
                showBack={true}
                onBackPress={() => {
                    if (activeModule) {
                        setActiveModule(null);
                        setSearchQuery('');
                    } else {
                        navigation.goBack();
                    }
                }}
                rightIcon="settings-outline"
                onRightPress={() => { }}
            />

            {activeModule ? renderDetailView() : renderModuleList()}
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
    section: {
        marginBottom: SPACING.lg,
    },
    sectionTitle: {
        fontSize: FONTS.h4,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
        marginBottom: SPACING.xs,
    },
    sectionDescription: {
        fontSize: FONTS.bodySmall,
        color: COLORS.textSecondary,
    },
    modulesGrid: {
        gap: SPACING.md,
        paddingBottom: SPACING.xl,
    },
    moduleCard: {
        flexDirection: 'row',
        padding: SPACING.md,
    },
    moduleIcon: {
        width: 56,
        height: 56,
        borderRadius: SIZES.radiusMD,
        alignItems: 'center',
        justifyContent: 'center',
    },
    moduleInfo: {
        flex: 1,
        marginLeft: SPACING.md,
    },
    moduleTitle: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightSemiBold,
        color: COLORS.textPrimary,
        marginBottom: SPACING.xs,
    },
    moduleDescription: {
        fontSize: FONTS.bodySmall,
        color: COLORS.textSecondary,
        marginBottom: SPACING.sm,
    },
    moduleFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    countBadge: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: SPACING.xs,
        borderRadius: SIZES.radiusFull,
    },
    countText: {
        fontSize: FONTS.caption,
        fontWeight: FONTS.weightMedium,
    },
    detailContainer: {
        flex: 1,
    },
    detailHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.md,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    backButton: {
        marginRight: SPACING.md,
    },
    detailTitle: {
        fontSize: FONTS.h5,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
    },
    searchContainer: {
        padding: SPACING.md,
        backgroundColor: COLORS.white,
    },
    listContent: {
        padding: SPACING.md,
        paddingBottom: 80,
    },
    recordCard: {
        marginBottom: SPACING.md,
    },
    recordHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.xs,
    },
    recordTitle: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightSemiBold,
        color: COLORS.textPrimary,
    },
    codeBadge: {
        backgroundColor: COLORS.gray200,
        paddingHorizontal: SPACING.sm,
        paddingVertical: 2,
        borderRadius: SIZES.radiusXS,
    },
    codeText: {
        fontSize: FONTS.tiny,
        fontWeight: FONTS.weightBold,
        color: COLORS.textSecondary,
    },
    recordDescription: {
        fontSize: FONTS.bodySmall,
        color: COLORS.textSecondary,
        marginBottom: SPACING.md,
    },
    recordActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        borderTopWidth: 1,
        borderTopColor: COLORS.borderLight,
        paddingTop: SPACING.sm,
        gap: SPACING.md,
    },
    actionButton: {
        padding: SPACING.xs,
    },
    fabContainer: {
        position: 'absolute',
        bottom: SPACING.lg,
        right: SPACING.lg,
    },
    fab: {
        width: 60,
        height: 60,
        borderRadius: SIZES.radiusFull,
        alignItems: 'center',
        justifyContent: 'center',
        ...SHADOWS.orange,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: SPACING.xl,
    },
    emptyText: {
        color: COLORS.textLight,
        fontSize: FONTS.body,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    }
});

export default AdminScreen;
