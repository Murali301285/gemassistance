import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DataTable } from 'react-native-paper';
import Header from '../components/Header';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../constants/theme';
import { getExpenses, getAdvances } from '../services/masterDataService';
import { useAuth } from '../contexts/AuthContext';

const ReportsScreen = ({ navigation }) => {
    const { user } = useAuth();
    const [reportType, setReportType] = useState('Expense'); // Expense, Advance, Task
    const [fromDate, setFromDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]);
    const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);
    const [showData, setShowData] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);

    // Pagination state
    const [page, setPage] = useState(0);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    const [tableData, setTableData] = useState([]);

    const handleShowReport = async () => {
        setLoading(true);
        try {
            let data = [];
            const filters = {
                fromDate,
                toDate,
                userId: user.role === 'admin' ? null : user.uid // Admins see all, users see theirs
            };

            if (reportType === 'Expense') {
                const result = await getExpenses(filters);
                if (result.success) {
                    data = result.data.map(item => ({
                        id: item.id,
                        col1: item.date,
                        col2: item.categoryName || 'Uncategorized',
                        col3: `₹${item.amount}`,
                        col4: item.remarks || '-',
                        status: item.status
                    }));
                }
            } else if (reportType === 'Advance') {
                const result = await getAdvances(filters.userId);
                if (result.success) {
                    // Filter by date manually as getAdvances doesn't support date filter yet
                    data = result.data
                        .filter(item => {
                            const date = item.requestedAt.split('T')[0];
                            return date >= fromDate && date <= toDate;
                        })
                        .map(item => ({
                            id: item.id,
                            col1: item.requestedAt.split('T')[0],
                            col2: item.purpose,
                            col3: `₹${item.amount}`,
                            col4: `Bal: ₹${item.remainingAmount}`,
                            status: item.status
                        }));
                }
            } else {
                // Mock for Task/Ticket
                data = []; // Implement later
                Alert.alert('Info', 'Task/Ticket reports coming soon');
            }

            setTableData(data);
            setShowData(true);
            setPage(0);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to generate report');
        }
        setLoading(false);
    };

    const handleExport = () => {
        Alert.alert('Export', `Exporting ${reportType} report to CSV...`);
    };

    // Filter data based on search
    const filteredData = tableData.filter(item =>
        Object.values(item).some(val =>
            String(val).toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    // Pagination logic
    const from = page * itemsPerPage;
    const to = Math.min((page + 1) * itemsPerPage, filteredData.length);
    const displayedData = filteredData.slice(from, from + itemsPerPage);

    const ReportTypeButton = ({ type, icon }) => (
        <TouchableOpacity
            style={[
                styles.typeButton,
                reportType === type && styles.typeButtonActive
            ]}
            onPress={() => {
                setReportType(type);
                setShowData(false);
            }}
        >
            <Ionicons
                name={icon}
                size={20}
                color={reportType === type ? COLORS.white : COLORS.textSecondary}
            />
            <Text style={[
                styles.typeButtonText,
                reportType === type && styles.typeButtonTextActive
            ]}>{type}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <Header
                title="Reports"
                showMenu={true}
                onMenuPress={() => navigation.openDrawer()}
            />

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Filters Section */}
                <Card style={styles.filterCard}>
                    <Text style={styles.cardTitle}>Report Settings</Text>

                    <View style={styles.typeContainer}>
                        <ReportTypeButton type="Expense" icon="wallet" />
                        <ReportTypeButton type="Advance" icon="cash" />
                        <ReportTypeButton type="Task" icon="clipboard" />
                    </View>

                    <View style={styles.dateRow}>
                        <View style={styles.dateInput}>
                            <Text style={styles.label}>From Date</Text>
                            <Input
                                value={fromDate}
                                onChangeText={setFromDate}
                                placeholder="YYYY-MM-DD"
                                icon="calendar"
                            />
                        </View>
                        <View style={styles.dateInput}>
                            <Text style={styles.label}>To Date</Text>
                            <Input
                                value={toDate}
                                onChangeText={setToDate}
                                placeholder="YYYY-MM-DD"
                                icon="calendar"
                            />
                        </View>
                    </View>

                    <Button
                        title="Show Report"
                        onPress={handleShowReport}
                        loading={loading}
                        style={styles.showButton}
                    />
                </Card>

                {/* Results Section */}
                {showData && (
                    <Card style={styles.resultsCard}>
                        <View style={styles.resultsHeader}>
                            <Text style={styles.cardTitle}>{reportType} Report</Text>
                            <View style={styles.headerActions}>
                                <TouchableOpacity style={styles.exportButton} onPress={handleExport}>
                                    <Ionicons name="download-outline" size={20} color={COLORS.primary} />
                                    <Text style={styles.exportText}>Export</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <Input
                            placeholder="Search records..."
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            icon="search"
                            style={styles.searchInput}
                        />

                        <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                            <View style={{ minWidth: '100%' }}>
                                <DataTable>
                                    <DataTable.Header>
                                        <DataTable.Title style={{ flex: 1.5 }}>Date</DataTable.Title>
                                        <DataTable.Title style={{ flex: 2 }}>{reportType === 'Expense' ? 'Category' : 'Purpose'}</DataTable.Title>
                                        <DataTable.Title style={{ flex: 1.5 }} numeric>Amount</DataTable.Title>
                                        <DataTable.Title style={{ flex: 2 }}>{reportType === 'Expense' ? 'Remarks' : 'Details'}</DataTable.Title>
                                        <DataTable.Title style={{ flex: 2 }}>Status</DataTable.Title>
                                    </DataTable.Header>

                                    {displayedData.map((item) => (
                                        <DataTable.Row key={item.id}>
                                            <DataTable.Cell style={{ flex: 1.5 }}>{item.col1}</DataTable.Cell>
                                            <DataTable.Cell style={{ flex: 2 }}>{item.col2}</DataTable.Cell>
                                            <DataTable.Cell style={{ flex: 1.5 }} numeric>{item.col3}</DataTable.Cell>
                                            <DataTable.Cell style={{ flex: 2 }}>{item.col4}</DataTable.Cell>
                                            <DataTable.Cell style={{ flex: 2 }}>
                                                <View style={[
                                                    styles.statusBadge,
                                                    {
                                                        backgroundColor:
                                                            item.status === 'Approved' || item.status === 'Paid' ? COLORS.success + '20' :
                                                                item.status === 'Rejected' ? COLORS.error + '20' :
                                                                    COLORS.warning + '20'
                                                    }
                                                ]}>
                                                    <Text style={[
                                                        styles.statusText,
                                                        {
                                                            color:
                                                                item.status === 'Approved' || item.status === 'Paid' ? COLORS.success :
                                                                    item.status === 'Rejected' ? COLORS.error :
                                                                        COLORS.warning
                                                        }
                                                    ]}>{item.status}</Text>
                                                </View>
                                            </DataTable.Cell>
                                        </DataTable.Row>
                                    ))}

                                    <DataTable.Pagination
                                        page={page}
                                        numberOfPages={Math.ceil(filteredData.length / itemsPerPage)}
                                        onPageChange={(page) => setPage(page)}
                                        label={`${from + 1}-${to} of ${filteredData.length}`}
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
                )}

                <View style={{ height: 100 }} />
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
    filterCard: {
        marginBottom: SPACING.md,
    },
    cardTitle: {
        fontSize: FONTS.h5,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
        marginBottom: SPACING.md,
    },
    typeContainer: {
        flexDirection: 'row',
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusMD,
        padding: 4,
        marginBottom: SPACING.md,
    },
    typeButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: SPACING.sm,
        borderRadius: SIZES.radiusSM,
        gap: SPACING.xs,
    },
    typeButtonActive: {
        backgroundColor: COLORS.primary,
        ...SHADOWS.small,
    },
    typeButtonText: {
        fontSize: FONTS.bodySmall,
        fontWeight: FONTS.weightMedium,
        color: COLORS.textSecondary,
    },
    typeButtonTextActive: {
        color: COLORS.white,
        fontWeight: FONTS.weightBold,
    },
    dateRow: {
        flexDirection: 'row',
        gap: SPACING.md,
        marginBottom: SPACING.md,
    },
    dateInput: {
        flex: 1,
    },
    label: {
        fontSize: FONTS.caption,
        color: COLORS.textSecondary,
        marginBottom: SPACING.xs,
        marginLeft: SPACING.xs,
    },
    showButton: {
        marginTop: SPACING.xs,
    },
    resultsCard: {
        marginBottom: SPACING.md,
        padding: 0,
        paddingTop: SPACING.md,
    },
    resultsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: SPACING.md,
        marginBottom: SPACING.sm,
    },
    headerActions: {
        flexDirection: 'row',
    },
    exportButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.xs,
        padding: SPACING.xs,
    },
    exportText: {
        color: COLORS.primary,
        fontWeight: FONTS.weightMedium,
        fontSize: FONTS.bodySmall,
    },
    searchInput: {
        marginHorizontal: SPACING.md,
        marginBottom: SPACING.sm,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        alignSelf: 'flex-start',
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
});

export default ReportsScreen;
