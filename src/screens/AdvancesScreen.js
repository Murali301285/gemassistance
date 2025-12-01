import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';
import Card from '../components/Card';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../constants/theme';
import { getAdvances } from '../services/masterDataService';
import { useAuth } from '../contexts/AuthContext';
import { useFocusEffect } from '@react-navigation/native';

const formatIndianCurrency = (amount) => {
    if (!amount) return '0.00';
    const num = parseFloat(amount).toFixed(2);
    const [integer, decimal] = num.split('.');
    let lastThree = integer.substring(integer.length - 3);
    const otherNumbers = integer.substring(0, integer.length - 3);
    if (otherNumbers !== '') lastThree = ',' + lastThree;
    return otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + lastThree + '.' + decimal;
};

const AdvancesScreen = ({ navigation }) => {
    const { user } = useAuth();
    const [advances, setAdvances] = useState([]);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        React.useCallback(() => {
            fetchAdvances();
        }, [])
    );

    const fetchAdvances = async () => {
        setLoading(true);
        try {
            const result = await getAdvances(user.uid);
            if (result.success) {
                setAdvances(result.data);
            } else {
                Alert.alert('Error', 'Failed to load advances');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'An unexpected error occurred');
        }
        setLoading(false);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Approved': return COLORS.success;
            case 'Rejected': return COLORS.error;
            case 'Paid': return COLORS.success;
            case 'Partially Adjusted': return COLORS.info;
            case 'Fully Adjusted': return COLORS.textSecondary;
            default: return COLORS.warning; // Requested
        }
    };

    const renderItem = ({ item }) => (
        <Card style={styles.card}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.amount}>₹{formatIndianCurrency(item.amount)}</Text>
                    <Text style={styles.date}>Requested: {new Date(item.requestedAt).toLocaleDateString()}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
                </View>
            </View>

            <View style={styles.details}>
                <Text style={styles.purpose}>{item.purpose}</Text>
                <View style={styles.metaRow}>
                    <Text style={styles.metaText}>Method: {item.paymentMethod}</Text>
                    {item.dateNeeded && <Text style={styles.metaText}>Needed by: {item.dateNeeded}</Text>}
                </View>
            </View>

            <View style={styles.footer}>
                <View style={styles.balanceContainer}>
                    <Text style={styles.balanceLabel}>Remaining Balance:</Text>
                    <Text style={styles.balanceValue}>₹{formatIndianCurrency(item.remainingAmount)}</Text>
                </View>
                <View style={styles.balanceContainer}>
                    <Text style={styles.balanceLabel}>Adjusted:</Text>
                    <Text style={styles.balanceValue}>₹{formatIndianCurrency(item.adjustedAmount)}</Text>
                </View>
            </View>
        </Card>
    );

    return (
        <View style={styles.container}>
            <Header
                title="My Advances"
                showMenu={true}
                onMenuPress={() => navigation.openDrawer()}
            />

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={advances}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>No advances found</Text>
                        </View>
                    }
                />
            )}

            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('AdvanceRequestForm')}
                activeOpacity={0.8}
            >
                <Ionicons name="add" size={28} color={COLORS.white} />
            </TouchableOpacity>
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
        paddingBottom: 100,
    },
    card: {
        marginBottom: SPACING.md,
        padding: SPACING.md,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: SPACING.sm,
    },
    amount: {
        fontSize: FONTS.h4,
        fontWeight: FONTS.weightBold,
        color: COLORS.primary,
    },
    date: {
        fontSize: FONTS.caption,
        color: COLORS.textSecondary,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    details: {
        marginBottom: SPACING.md,
    },
    purpose: {
        fontSize: FONTS.body,
        color: COLORS.textPrimary,
        marginBottom: SPACING.xs,
    },
    metaRow: {
        flexDirection: 'row',
        gap: SPACING.md,
    },
    metaText: {
        fontSize: FONTS.caption,
        color: COLORS.textSecondary,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        borderTopColor: COLORS.borderLight,
        paddingTop: SPACING.sm,
    },
    balanceContainer: {
        alignItems: 'flex-start',
    },
    balanceLabel: {
        fontSize: FONTS.caption,
        color: COLORS.textSecondary,
    },
    balanceValue: {
        fontSize: FONTS.bodySmall,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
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
        width: 60,
        height: 60,
        borderRadius: SIZES.radiusFull,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        ...SHADOWS.orange,
    },
});

export default AdvancesScreen;
