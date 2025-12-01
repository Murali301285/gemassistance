import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, FlatList, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DataTable } from 'react-native-paper';
import Header from '../components/Header';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../constants/theme';
import { getUserExpenses, deleteExpense } from '../services/masterDataService';
import { useAuth } from '../contexts/AuthContext';
import { useFocusEffect } from '@react-navigation/native';

// Indian Currency Formatter
const formatIndianCurrency = (amount) => {
    if (!amount) return '0.00';
    const num = parseFloat(amount).toFixed(2);
    const [integer, decimal] = num.split('.');

    let lastThree = integer.substring(integer.length - 3);
    const otherNumbers = integer.substring(0, integer.length - 3);

    if (otherNumbers !== '') {
        lastThree = ',' + lastThree;
    }

    const formatted = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + lastThree;
    return formatted + '.' + decimal;
};

const ExpensesScreen = ({ navigation }) => {
    const { user } = useAuth();

    // State: Data & Filters
    const [allExpenses, setAllExpenses] = useState([]);
    const [filteredExpenses, setFilteredExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [selectedType, setSelectedType] = useState('All');

    // State: View Modes
    const [viewMode, setViewMode] = useState('modern'); // 'modern' | 'tabular'
    const [modernSubView, setModernSubView] = useState('comprehensive'); // 'comprehensive' | 'category'

    // State: Table Features
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(0);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [showTypeModal, setShowTypeModal] = useState(false);

    useFocusEffect(
        React.useCallback(() => {
            fetchExpenses();
        }, [])
    );

    const fetchExpenses = async () => {
        setLoading(true);
        try {
            const result = await getUserExpenses(user.uid);
            if (result.success) {
                setAllExpenses(result.data);
                setFilteredExpenses(result.data);
            } else {
                Alert.alert('Error', 'Failed to load expenses');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'An unexpected error occurred');
        }
        setLoading(false);
    };

    // Filter Logic
    useEffect(() => {
        applyFilters();
    }, [fromDate, toDate, selectedType, allExpenses]);

    const applyFilters = () => {
        let result = allExpenses.filter(item => {
            const itemDate = new Date(item.date);

            // Date range filter
            let dateMatch = true;
            if (fromDate) {
                const from = new Date(fromDate);
                dateMatch = dateMatch && itemDate >= from;
            }
            if (toDate) {
                const to = new Date(toDate);
                to.setHours(23, 59, 59, 999);
                dateMatch = dateMatch && itemDate <= to;
            }

            const isTypeMatch = selectedType === 'All' || item.categoryName === selectedType;
            return dateMatch && isTypeMatch;
        });
        setFilteredExpenses(result);
        setPage(0);
    };

    // Search Logic (for Table)
    const tableData = useMemo(() => {
        if (!searchQuery) return filteredExpenses;
        return filteredExpenses.filter(item =>
            (item.remarks && item.remarks.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (item.categoryName && item.categoryName.toLowerCase().includes(searchQuery.toLowerCase())) ||
            item.amount.toString().includes(searchQuery)
        );
    }, [filteredExpenses, searchQuery]);

    // Summary Calculations
    const summary = useMemo(() => {
        const total = filteredExpenses.reduce((sum, item) => sum + item.amount, 0);
        return {
            total,
            count: filteredExpenses.length
        };
    }, [filteredExpenses]);

    // Pagination Logic
    const from = page * itemsPerPage;
    const to = Math.min((page + 1) * itemsPerPage, tableData.length);
    const displayedTableData = tableData.slice(from, from + itemsPerPage);

    // Handlers
    const handleExport = () => {
        Alert.alert('Export', 'Exporting data to CSV...');
    };

    const handleViewDocument = (url) => {
        if (url) {
            Alert.alert('View Document', 'Document viewer coming soon');
            // In a real app, use Linking.openURL(url) or a WebView
        } else {
            Alert.alert('No Document', 'No receipt attached to this expense');
        }
    };

    const handleDelete = (id) => {
        Alert.alert('Delete', 'Are you sure you want to delete this expense?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    setLoading(true);
                    const result = await deleteExpense(id);
                    if (result.success) {
                        fetchExpenses();
                    } else {
                        Alert.alert('Error', result.error || 'Failed to delete expense');
                        setLoading(false);
                    }
                }
            }
        ]);
    };

    // Render Helpers
    const renderDateSelector = () => (
        <View style={styles.dateRangeContainer}>
            <View style={styles.dateInputWrapper}>
                <Input
                    label="From Date"
                    placeholder="YYYY-MM-DD"
                    value={fromDate}
                    onChangeText={setFromDate}
                    icon="calendar-outline"
                    style={{ marginBottom: 0 }}
                />
            </View>
            <View style={styles.dateInputWrapper}>
                <Input
                    label="To Date"
                    placeholder="YYYY-MM-DD"
                    value={toDate}
                    onChangeText={setToDate}
                    icon="calendar-outline"
                    style={{ marginBottom: 0 }}
                />
            </View>
        </View>
    );

    const renderSummarySection = () => (
        <View style={styles.summaryContainer}>
            <Card style={styles.summaryCard}>
                <View style={styles.summaryRow}>
                    <View>
                        <Text style={styles.summaryLabel}>Total Expense</Text>
                        <Text style={styles.summaryValue}>₹{formatIndianCurrency(summary.total)}</Text>
                    </View>
                    <View style={styles.summaryDivider} />
                    <View>
                        <Text style={styles.summaryLabel}>No. of Expenses</Text>
                        <Text style={styles.summaryValue}>{summary.count}</Text>
                    </View>
                </View>
            </Card>
        </View>
    );

    const getStatusColor = (status) => {
        switch (status) {
            case 'Approved': return COLORS.success;
            case 'Rejected': return COLORS.error;
            case 'Submitted': return COLORS.info;
            case 'Paid': return COLORS.success;
            default: return COLORS.warning; // Draft
        }
    };

    const renderModernView = () => {
        return (
            <View style={styles.modernList}>
                {filteredExpenses.map((item) => (
                    <Card key={item.id} style={styles.expenseCard}>
                        <View style={styles.expenseHeader}>
                            <View style={styles.expenseTypeContainer}>
                                <View style={[styles.typeDot, { backgroundColor: COLORS.primary }]} />
                                <Text style={styles.expenseType}>{item.categoryName || 'Uncategorized'}</Text>
                            </View>
                            <Text style={styles.expenseDate}>{item.date}</Text>
                        </View>
                        <View style={styles.expenseBody}>
                            <Text style={styles.expenseDesc}>{item.remarks || 'No description'}</Text>
                            <Text style={styles.expenseAmount}>
                                {item.currencyCode} {formatIndianCurrency(item.amount)}
                            </Text>
                        </View>
                        <View style={styles.expenseFooter}>
                            <View style={[
                                styles.statusBadge,
                                { backgroundColor: getStatusColor(item.status) + '20' }
                            ]}>
                                <Text style={[
                                    styles.statusText,
                                    { color: getStatusColor(item.status) }
                                ]}>{item.status}</Text>
                            </View>
                            <View style={styles.actionButtons}>
                                {item.fileUrl && (
                                    <TouchableOpacity onPress={() => handleViewDocument(item.fileUrl)}>
                                        <Ionicons name="document-text-outline" size={20} color={COLORS.textSecondary} />
                                    </TouchableOpacity>
                                )}
                                {item.status === 'Draft' && (
                                    <TouchableOpacity onPress={() => handleDelete(item.id)}>
                                        <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    </Card>
                ))}
            </View>
        );
    };

    const renderTabularView = () => {
        // Category Grouped View
        if (modernSubView === 'category') {
            const grouped = filteredExpenses.reduce((acc, item) => {
                const type = item.categoryName || 'Uncategorized';
                if (!acc[type]) {
                    acc[type] = { count: 0, amount: 0 };
                }
                acc[type].count += 1;
                acc[type].amount += item.amount;
                return acc;
            }, {});

            return (
                <Card style={styles.tableCard}>
                    <DataTable>
                        <DataTable.Header>
                            <DataTable.Title style={{ flex: 1 }}>Sl</DataTable.Title>
                            <DataTable.Title style={{ flex: 3 }}>Category</DataTable.Title>
                            <DataTable.Title numeric style={{ flex: 2 }}>Count</DataTable.Title>
                            <DataTable.Title numeric style={{ flex: 3 }}>Total Amount</DataTable.Title>
                        </DataTable.Header>

                        {Object.entries(grouped).map(([type, data], index) => (
                            <DataTable.Row key={type}>
                                <DataTable.Cell style={{ flex: 1 }}>{index + 1}</DataTable.Cell>
                                <DataTable.Cell style={{ flex: 3 }}>{type}</DataTable.Cell>
                                <DataTable.Cell numeric style={{ flex: 2 }}>{data.count}</DataTable.Cell>
                                <DataTable.Cell numeric style={{ flex: 3 }}>₹{formatIndianCurrency(data.amount)}</DataTable.Cell>
                            </DataTable.Row>
                        ))}
                    </DataTable>
                </Card>
            );
        }

        // Comprehensive View (Default)
        return (
            <Card style={styles.tableCard}>
                <View style={styles.tableHeader}>
                    <Input
                        placeholder="Search..."
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        icon="search"
                        style={styles.searchInput}
                    />
                    <TouchableOpacity style={styles.exportButton} onPress={handleExport}>
                        <Ionicons name="download-outline" size={20} color={COLORS.primary} />
                    </TouchableOpacity>
                </View>

                <ScrollView horizontal contentContainerStyle={{ flexGrow: 1 }}>
                    <View style={{ minWidth: '100%' }}>
                        <DataTable>
                            <DataTable.Header>
                                <DataTable.Title style={{ flex: 0.5 }}>Sl</DataTable.Title>
                                <DataTable.Title style={{ flex: 1.5 }}>Date</DataTable.Title>
                                <DataTable.Title style={{ flex: 1.5 }}>Category</DataTable.Title>
                                <DataTable.Title style={{ flex: 2.5 }}>Description</DataTable.Title>
                                <DataTable.Title numeric style={{ flex: 1.8, paddingRight: SPACING.md }}>Amount</DataTable.Title>
                                <DataTable.Title style={{ flex: 1.5, paddingLeft: SPACING.md }}>Status</DataTable.Title>
                                <DataTable.Title style={{ flex: 2 }}>Actions</DataTable.Title>
                            </DataTable.Header>

                            {displayedTableData.map((item, index) => (
                                <DataTable.Row key={item.id}>
                                    <DataTable.Cell style={{ flex: 0.5 }}>{from + index + 1}</DataTable.Cell>
                                    <DataTable.Cell style={{ flex: 1.5 }}>{item.date}</DataTable.Cell>
                                    <DataTable.Cell style={{ flex: 1.5 }}>{item.categoryName}</DataTable.Cell>
                                    <DataTable.Cell style={{ flex: 2.5 }}>{item.remarks}</DataTable.Cell>
                                    <DataTable.Cell numeric style={{ flex: 1.8, paddingRight: SPACING.md }}>₹{formatIndianCurrency(item.amount)}</DataTable.Cell>
                                    <DataTable.Cell style={{ flex: 1.5, paddingLeft: SPACING.md }}>
                                        <Text style={{
                                            color: getStatusColor(item.status),
                                            fontWeight: 'bold',
                                            fontSize: 12
                                        }}>{item.status}</Text>
                                    </DataTable.Cell>
                                    <DataTable.Cell style={{ flex: 2 }}>
                                        <View style={styles.actionButtons}>
                                            {item.status === 'Draft' && (
                                                <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.actionIcon}>
                                                    <Ionicons name="trash-outline" size={18} color={COLORS.error} />
                                                </TouchableOpacity>
                                            )}
                                            {item.fileUrl && (
                                                <TouchableOpacity onPress={() => handleViewDocument(item.fileUrl)} style={styles.actionIcon}>
                                                    <Ionicons name="document-text-outline" size={18} color={COLORS.primary} />
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    </DataTable.Cell>
                                </DataTable.Row>
                            ))}

                            <DataTable.Pagination
                                page={page}
                                numberOfPages={Math.ceil(tableData.length / itemsPerPage)}
                                onPageChange={page => setPage(page)}
                                label={`${from + 1}-${to} of ${tableData.length}`}
                                numberOfItemsPerPageList={[10, 20, 50]}
                                numberOfItemsPerPage={itemsPerPage}
                                onItemsPerPageChange={setItemsPerPage}
                                showFastPaginationControls
                                selectPageDropdownLabel={'Rows per page'}
                            />
                        </DataTable>
                    </View>
                </ScrollView>
            </Card>
        );
    };

    return (
        <View style={styles.container}>
            <Header
                title="Expenses"
                showMenu={true}
                onMenuPress={() => navigation.openDrawer()}
                rightIcon={user?.role === 'admin' ? "checkmark-done-circle-outline" : null}
                onRightPress={() => {
                    if (user?.role === 'admin') {
                        navigation.navigate('ExpenseApprovalScreen');
                    }
                }}
            />

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                    {/* Header Section: Filters & Controls */}
                    <Card style={styles.filterCard}>
                        {renderDateSelector()}

                        <View style={styles.filterRow}>
                            <TouchableOpacity
                                style={styles.filterButton}
                                onPress={() => setShowTypeModal(true)}
                            >
                                <Ionicons name="pricetag-outline" size={16} color={COLORS.textSecondary} />
                                <Text style={styles.filterButtonText}>
                                    {selectedType === 'All' ? 'All Categories' : selectedType}
                                </Text>
                                <Ionicons name="chevron-down" size={16} color={COLORS.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.viewToggleContainer}>
                            <View style={styles.viewToggle}>
                                <TouchableOpacity
                                    style={[styles.toggleBtn, viewMode === 'modern' && styles.toggleBtnActive]}
                                    onPress={() => setViewMode('modern')}
                                >
                                    <Ionicons name="grid-outline" size={16} color={viewMode === 'modern' ? COLORS.white : COLORS.textSecondary} />
                                    <Text style={[styles.toggleText, viewMode === 'modern' && styles.toggleTextActive]}>Modern</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.toggleBtn, viewMode === 'tabular' && styles.toggleBtnActive]}
                                    onPress={() => setViewMode('tabular')}
                                >
                                    <Ionicons name="list-outline" size={16} color={viewMode === 'tabular' ? COLORS.white : COLORS.textSecondary} />
                                    <Text style={[styles.toggleText, viewMode === 'tabular' && styles.toggleTextActive]}>Tabular</Text>
                                </TouchableOpacity>
                            </View>

                            {viewMode === 'tabular' && (
                                <View style={styles.subViewToggle}>
                                    <TouchableOpacity onPress={() => setModernSubView('comprehensive')}>
                                        <Text style={[styles.subViewText, modernSubView === 'comprehensive' && styles.subViewTextActive]}>All</Text>
                                    </TouchableOpacity>
                                    <View style={styles.verticalDivider} />
                                    <TouchableOpacity onPress={() => setModernSubView('category')}>
                                        <Text style={[styles.subViewText, modernSubView === 'category' && styles.subViewTextActive]}>Category</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>

                        <Button title="Show Results" onPress={applyFilters} style={{ marginTop: SPACING.sm }} />
                    </Card>

                    {/* Summary Section */}
                    {renderSummarySection()}

                    {/* Main Content */}
                    {filteredExpenses.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>No expenses found</Text>
                        </View>
                    ) : (
                        viewMode === 'modern' ? renderModernView() : renderTabularView()
                    )}

                    <View style={{ height: 100 }} />
                </ScrollView>
            )}

            {/* Back to Assist Button */}
            <TouchableOpacity
                style={styles.backToAssistButton}
                onPress={() => navigation.navigate('Assist')}
                activeOpacity={0.8}
            >
                <Ionicons name="chatbubbles" size={20} color={COLORS.white} />
                <Text style={styles.backToAssistText}>AI Assist</Text>
            </TouchableOpacity>

            {/* FAB for New Expense */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('ExpenseEntryForm')}
                activeOpacity={0.8}
            >
                <Ionicons name="add" size={28} color={COLORS.white} />
            </TouchableOpacity>

            {/* Type Selection Modal */}
            <Modal
                visible={showTypeModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowTypeModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowTypeModal(false)}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Select Category</Text>
                        <ScrollView style={{ maxHeight: 300 }}>
                            <TouchableOpacity
                                style={styles.modalItem}
                                onPress={() => {
                                    setSelectedType('All');
                                    setShowTypeModal(false);
                                }}
                            >
                                <Text style={[
                                    styles.modalItemText,
                                    selectedType === 'All' && styles.modalItemTextActive
                                ]}>All Categories</Text>
                                {selectedType === 'All' && (
                                    <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                                )}
                            </TouchableOpacity>
                            {/* Get unique categories from expenses */}
                            {[...new Set(allExpenses.map(item => item.categoryName))].filter(Boolean).map((type) => (
                                <TouchableOpacity
                                    key={type}
                                    style={styles.modalItem}
                                    onPress={() => {
                                        setSelectedType(type);
                                        setShowTypeModal(false);
                                    }}
                                >
                                    <Text style={[
                                        styles.modalItemText,
                                        selectedType === type && styles.modalItemTextActive
                                    ]}>{type}</Text>
                                    {selectedType === type && (
                                        <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>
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
    filterCard: {
        marginBottom: SPACING.md,
    },
    dateRangeContainer: {
        flexDirection: 'row',
        gap: SPACING.md,
        marginBottom: SPACING.md,
    },
    dateInputWrapper: {
        flex: 1,
    },
    filterRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    filterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        borderRadius: SIZES.radiusSM,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: SPACING.xs,
        flex: 1,
    },
    filterButtonText: {
        flex: 1,
        fontSize: FONTS.bodySmall,
        color: COLORS.textPrimary,
    },
    viewToggleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },
    viewToggle: {
        flexDirection: 'row',
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusSM,
        padding: 2,
    },
    toggleBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: SIZES.radiusXS,
        gap: 4,
    },
    toggleBtnActive: {
        backgroundColor: COLORS.primary,
    },
    toggleText: {
        fontSize: FONTS.tiny,
        color: COLORS.textSecondary,
        fontWeight: FONTS.weightMedium,
    },
    toggleTextActive: {
        color: COLORS.white,
        fontWeight: FONTS.weightBold,
    },
    subViewToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: SIZES.radiusSM,
        paddingHorizontal: SPACING.sm,
        paddingVertical: 4,
    },
    subViewText: {
        fontSize: FONTS.tiny,
        color: COLORS.textSecondary,
        paddingHorizontal: SPACING.xs,
    },
    subViewTextActive: {
        color: COLORS.primary,
        fontWeight: FONTS.weightBold,
    },
    verticalDivider: {
        width: 1,
        height: 12,
        backgroundColor: COLORS.border,
        marginHorizontal: 4,
    },
    summaryContainer: {
        marginBottom: SPACING.md,
    },
    summaryCard: {
        backgroundColor: COLORS.primary,
        padding: SPACING.md,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    summaryLabel: {
        fontSize: FONTS.caption,
        color: 'rgba(255, 255, 255, 0.8)',
        marginBottom: 4,
    },
    summaryValue: {
        fontSize: FONTS.h4,
        fontWeight: FONTS.weightBold,
        color: COLORS.white,
    },
    summaryDivider: {
        width: 1,
        height: 40,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    modernList: {
        gap: SPACING.md,
    },
    expenseCard: {
        padding: SPACING.md,
    },
    expenseHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },
    expenseTypeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.xs,
    },
    typeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    expenseType: {
        fontSize: FONTS.caption,
        fontWeight: FONTS.weightBold,
        color: COLORS.textSecondary,
        textTransform: 'uppercase',
    },
    expenseDate: {
        fontSize: FONTS.caption,
        color: COLORS.textLight,
    },
    expenseBody: {
        marginBottom: SPACING.md,
    },
    expenseDesc: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightMedium,
        color: COLORS.textPrimary,
        marginBottom: 4,
    },
    expenseAmount: {
        fontSize: FONTS.h4,
        fontWeight: FONTS.weightBold,
        color: COLORS.primary,
    },
    expenseFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: COLORS.borderLight,
        paddingTop: SPACING.sm,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    tableCard: {
        padding: 0,
        paddingTop: SPACING.md,
    },
    tableHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.md,
        marginBottom: SPACING.sm,
        gap: SPACING.sm,
    },
    searchInput: {
        flex: 1,
        marginBottom: 0,
    },
    exportButton: {
        width: 44,
        height: 44,
        borderRadius: SIZES.radiusSM,
        backgroundColor: COLORS.background,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 8,
    },
    actionIcon: {
        padding: 4,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: SPACING.xl,
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusMD,
        padding: SPACING.lg,
    },
    modalTitle: {
        fontSize: FONTS.h4,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
        marginBottom: SPACING.md,
    },
    modalItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderLight,
    },
    modalItemText: {
        fontSize: FONTS.body,
        color: COLORS.textPrimary,
    },
    modalItemTextActive: {
        color: COLORS.primary,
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
    fab: {
        position: 'absolute',
        bottom: SPACING.lg,
        right: SPACING.lg,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        ...SHADOWS.medium,
    },
    backToAssistButton: {
        position: 'absolute',
        bottom: 90, // Above FAB
        right: SPACING.lg,
        backgroundColor: COLORS.info,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.sm,
        paddingHorizontal: SPACING.md,
        borderRadius: SIZES.radiusFull,
        gap: SPACING.xs,
        ...SHADOWS.large,
    },
    backToAssistText: {
        color: COLORS.white,
        fontSize: FONTS.bodySmall,
        fontWeight: FONTS.weightSemiBold,
    },
});

export default ExpensesScreen;
