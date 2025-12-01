import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import Header from '../components/Header';
import Card from '../components/Card';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../constants/theme';
import { TICKET_STATUSES } from '../constants/seedData';
import { getTickets, deleteTicket } from '../services/masterDataService';
import { useAuth } from '../contexts/AuthContext';

const TicketsScreen = ({ navigation }) => {
    const { user } = useAuth();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        React.useCallback(() => {
            fetchTickets();
        }, [])
    );

    const fetchTickets = async () => {
        setLoading(true);
        try {
            const result = await getTickets(user.uid);
            if (result.success) {
                setTickets(result.data);
            } else {
                Alert.alert('Error', 'Failed to load tickets');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'An unexpected error occurred');
        }
        setLoading(false);
    };

    const canEdit = (ticket) => {
        const timeDiff = Date.now() - new Date(ticket.createdAt?.seconds ? ticket.createdAt.seconds * 1000 : ticket.createdAt).getTime();
        const hours = timeDiff / (1000 * 60 * 60);
        return hours <= 24;
    };

    const getStatusColor = (statusId) => {
        const status = TICKET_STATUSES.find(s => s.id === statusId);
        return status?.color || COLORS.gray500;
    };

    const getStatusLabel = (statusId) => {
        const status = TICKET_STATUSES.find(s => s.id === statusId);
        return status?.label || 'Unknown';
    };

    const getPriorityColor = (priority) => {
        const colors = {
            'High': COLORS.error,
            'Medium': COLORS.warning,
            'Low': COLORS.success,
        };
        return colors[priority] || COLORS.gray500;
    };

    const handleDelete = (id) => {
        Alert.alert(
            'Delete Ticket',
            'Are you sure you want to delete this ticket?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        setLoading(true);
                        const result = await deleteTicket(id);
                        if (result.success) {
                            fetchTickets();
                        } else {
                            Alert.alert('Error', result.error || 'Failed to delete ticket');
                            setLoading(false);
                        }
                    }
                }
            ]
        );
    };

    const renderTicketItem = ({ item }) => (
        <Card style={styles.ticketCard}>
            <View style={styles.ticketHeader}>
                <View style={[styles.priorityBadge, { borderColor: getPriorityColor(item.priority) }]}>
                    <Text style={[styles.priorityText, { color: getPriorityColor(item.priority) }]}>
                        {item.priority} Priority
                    </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}20` }]}>
                    <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                        {getStatusLabel(item.status)}
                    </Text>
                </View>
            </View>

            <View style={styles.ticketInfo}>
                <View style={styles.ticketIcon}>
                    <Ionicons name="ticket" size={24} color={COLORS.primary} />
                </View>
                <View style={styles.ticketDetails}>
                    <View style={styles.ticketTopRow}>
                        <Text style={styles.ticketType}>{item.ticketType}</Text>
                        <Text style={styles.ticketId}>#{item.id.slice(0, 6)}</Text>
                    </View>
                    <Text style={styles.ticketDescription}>{item.description}</Text>
                </View>
            </View>

            <View style={styles.ticketMeta}>
                <View style={styles.metaItem}>
                    <Ionicons name="calendar-outline" size={16} color={COLORS.textSecondary} />
                    <Text style={styles.metaText}>
                        Expected: {new Date(item.expectedCompletion).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                        })}
                    </Text>
                </View>
                {item.actualCompletion && (
                    <View style={styles.metaItem}>
                        <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
                        <Text style={[styles.metaText, { color: COLORS.success }]}>
                            Completed: {new Date(item.actualCompletion).toLocaleDateString('en-GB')}
                        </Text>
                    </View>
                )}
            </View>

            <View style={styles.ticketActions}>
                {canEdit(item) ? (
                    <>
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => navigation.navigate('TicketForm', { mode: 'edit', data: item })}
                        >
                            <Ionicons name="create-outline" size={18} color={COLORS.info} />
                            <Text style={[styles.actionText, { color: COLORS.info }]}>Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => handleDelete(item.id)}
                        >
                            <Ionicons name="trash-outline" size={18} color={COLORS.error} />
                            <Text style={[styles.actionText, { color: COLORS.error }]}>Delete</Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <View style={styles.lockedBadge}>
                        <Ionicons name="lock-closed" size={14} color={COLORS.gray500} />
                        <Text style={styles.lockedText}>Locked (24h passed)</Text>
                    </View>
                )}
            </View>
        </Card>
    );

    return (
        <View style={styles.container}>
            <Header
                title="Tickets"
                showMenu={true}
                onMenuPress={() => navigation.openDrawer()}
            />

            <View style={styles.content}>
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                    </View>
                ) : (
                    <>
                        {/* Summary */}
                        <View style={styles.summaryContainer}>
                            <Card style={styles.summaryCard}>
                                <Text style={styles.summaryCount}>{tickets.filter(t => t.status === 'open').length}</Text>
                                <Text style={styles.summaryLabel}>Open</Text>
                            </Card>
                            <Card style={styles.summaryCard}>
                                <Text style={styles.summaryCount}>{tickets.filter(t => t.status === 'in_progress').length}</Text>
                                <Text style={styles.summaryLabel}>In Progress</Text>
                            </Card>
                            <Card style={styles.summaryCard}>
                                <Text style={styles.summaryCount}>{tickets.filter(t => t.status === 'resolved').length}</Text>
                                <Text style={styles.summaryLabel}>Resolved</Text>
                            </Card>
                        </View>

                        {/* Tickets List */}
                        <FlatList
                            data={tickets}
                            renderItem={renderTicketItem}
                            keyExtractor={item => item.id}
                            contentContainerStyle={styles.ticketsList}
                            showsVerticalScrollIndicator={false}
                            ListEmptyComponent={
                                <View style={styles.emptyState}>
                                    <Text style={styles.emptyText}>No tickets found</Text>
                                </View>
                            }
                        />
                    </>
                )}

                {/* Add Button */}
                <View style={styles.fabContainer}>
                    {/* Back to Assist Button */}
                    <TouchableOpacity
                        style={styles.backToAssistButton}
                        onPress={() => navigation.navigate('Assist')}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="chatbubbles" size={20} color={COLORS.white} />
                        <Text style={styles.backToAssistText}>AI Assist</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.fab}
                        onPress={() => navigation.navigate('TicketForm', { mode: 'add' })}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="add" size={28} color={COLORS.white} />
                    </TouchableOpacity>
                </View>
            </View>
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
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    summaryContainer: {
        flexDirection: 'row',
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        gap: SPACING.sm,
    },
    summaryCard: {
        flex: 1,
        alignItems: 'center',
        padding: SPACING.md,
    },
    summaryCount: {
        fontSize: FONTS.h3,
        fontWeight: FONTS.weightBold,
        color: COLORS.primary,
    },
    summaryLabel: {
        fontSize: FONTS.caption,
        color: COLORS.textSecondary,
        marginTop: SPACING.xs,
    },
    ticketsList: {
        paddingHorizontal: SPACING.md,
        paddingBottom: 80,
    },
    ticketCard: {
        marginBottom: SPACING.md,
    },
    ticketHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    priorityBadge: {
        borderWidth: 1,
        borderRadius: SIZES.radiusFull,
        paddingHorizontal: SPACING.sm,
        paddingVertical: SPACING.xs,
    },
    priorityText: {
        fontSize: FONTS.tiny,
        fontWeight: FONTS.weightSemiBold,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.sm,
        paddingVertical: SPACING.xs,
        borderRadius: SIZES.radiusFull,
        gap: SPACING.xs,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: SIZES.radiusFull,
    },
    statusText: {
        fontSize: FONTS.tiny,
        fontWeight: FONTS.weightMedium,
    },
    ticketInfo: {
        flexDirection: 'row',
        marginBottom: SPACING.md,
    },
    ticketIcon: {
        width: 48,
        height: 48,
        borderRadius: SIZES.radiusMD,
        backgroundColor: COLORS.orangeOverlay,
        alignItems: 'center',
        justifyContent: 'center',
    },
    ticketDetails: {
        flex: 1,
        marginLeft: SPACING.md,
    },
    ticketTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.xs,
    },
    ticketType: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightSemiBold,
        color: COLORS.textPrimary,
    },
    ticketId: {
        fontSize: FONTS.caption,
        color: COLORS.textLight,
        fontFamily: 'monospace',
    },
    ticketDescription: {
        fontSize: FONTS.bodySmall,
        color: COLORS.textSecondary,
        lineHeight: 20,
    },
    ticketMeta: {
        gap: SPACING.xs,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.xs,
    },
    metaText: {
        fontSize: FONTS.caption,
        color: COLORS.textSecondary,
    },
    ticketActions: {
        flexDirection: 'row',
        marginTop: SPACING.md,
        paddingTop: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderLight,
        gap: SPACING.md,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.xs,
    },
    actionText: {
        fontSize: FONTS.bodySmall,
        fontWeight: FONTS.weightMedium,
    },
    lockedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.xs,
    },
    lockedText: {
        fontSize: FONTS.caption,
        color: COLORS.gray500,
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
    fabContainer: {
        position: 'absolute',
        bottom: SPACING.lg,
        right: SPACING.lg,
        alignItems: 'flex-end',
        gap: SPACING.md,
    },
    fab: {
        width: 60,
        height: 60,
        borderRadius: SIZES.radiusFull,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        ...SHADOWS.orange,
    },
    backToAssistButton: {
        backgroundColor: COLORS.info,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.sm,
        paddingHorizontal: SPACING.md,
        borderRadius: SIZES.radiusFull,
        gap: SPACING.xs,
        ...SHADOWS.large,
        marginBottom: SPACING.xs,
    },
    backToAssistText: {
        color: COLORS.white,
        fontSize: FONTS.bodySmall,
        fontWeight: FONTS.weightSemiBold,
    },
});

export default TicketsScreen;
