import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import Header from '../components/Header';
import Card from '../components/Card';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../constants/theme';
import { TASK_STATUSES } from '../constants/seedData';
import { getTasks, deleteTask } from '../services/masterDataService';
import { useAuth } from '../contexts/AuthContext';

const TasksScreen = ({ navigation }) => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        React.useCallback(() => {
            fetchTasks();
        }, [])
    );

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const result = await getTasks(user.uid);
            if (result.success) {
                setTasks(result.data);
            } else {
                Alert.alert('Error', 'Failed to load tasks');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'An unexpected error occurred');
        }
        setLoading(false);
    };

    const totalHours = tasks.reduce((sum, task) => sum + (task.totalHours || 0), 0);

    const canEdit = (task) => {
        const timeDiff = Date.now() - new Date(task.createdAt?.seconds ? task.createdAt.seconds * 1000 : task.createdAt).getTime();
        const hours = timeDiff / (1000 * 60 * 60);
        return hours <= 24;
    };

    const getStatusColor = (statusId) => {
        const status = TASK_STATUSES.find(s => s.id === statusId);
        return status?.color || COLORS.gray500;
    };

    const getStatusLabel = (statusId) => {
        const status = TASK_STATUSES.find(s => s.id === statusId);
        return status?.label || 'Unknown';
    };

    const handleDelete = (id) => {
        Alert.alert(
            'Delete Task',
            'Are you sure you want to delete this task?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        setLoading(true);
                        const result = await deleteTask(id);
                        if (result.success) {
                            fetchTasks();
                        } else {
                            Alert.alert('Error', result.error || 'Failed to delete task');
                            setLoading(false);
                        }
                    }
                }
            ]
        );
    };

    const renderTaskItem = ({ item }) => (
        <Card style={styles.taskCard}>
            <View style={styles.taskHeader}>
                <View style={styles.taskProject}>
                    <Ionicons name="folder" size={16} color={COLORS.primary} />
                    <Text style={styles.projectText}>{item.projectName || 'No Project'}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}20` }]}>
                    <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                        {getStatusLabel(item.status)}
                    </Text>
                </View>
            </View>

            <Text style={styles.taskName}>{item.taskName}</Text>
            <Text style={styles.taskType}>{item.taskType}</Text>

            <View style={styles.taskMeta}>
                <View style={styles.metaItem}>
                    <Ionicons name="calendar-outline" size={16} color={COLORS.textSecondary} />
                    <Text style={styles.metaText}>
                        {new Date(item.date).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short'
                        })}
                    </Text>
                </View>
                <View style={styles.metaItem}>
                    <Ionicons name="time-outline" size={16} color={COLORS.textSecondary} />
                    <Text style={styles.metaText}>
                        {item.startTime} - {item.endTime} ({item.totalHours}h)
                    </Text>
                </View>
            </View>

            {item.description && (
                <Text style={styles.taskDescription}>{item.description}</Text>
            )}

            <View style={styles.taskActions}>
                {canEdit(item) ? (
                    <>
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => navigation.navigate('TaskForm', { mode: 'edit', data: item })}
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
                title="Tasks"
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
                        {/* Summary Card */}
                        <Card variant="elevated" style={styles.summaryCard}>
                            <View style={styles.summaryRow}>
                                <View style={styles.summaryItem}>
                                    <Text style={styles.summaryValue}>{tasks.length}</Text>
                                    <Text style={styles.summaryLabel}>Tasks</Text>
                                </View>
                                <View style={styles.summaryDivider} />
                                <View style={styles.summaryItem}>
                                    <Text style={styles.summaryValue}>{totalHours.toFixed(1)}h</Text>
                                    <Text style={styles.summaryLabel}>Total Hours</Text>
                                </View>
                                <View style={styles.summaryDivider} />
                                <View style={styles.summaryItem}>
                                    <Text style={styles.summaryValue}>{tasks.filter(t => t.status === 'completed').length}</Text>
                                    <Text style={styles.summaryLabel}>Completed</Text>
                                </View>
                            </View>
                        </Card>

                        {/* Tasks List */}
                        <FlatList
                            data={tasks}
                            renderItem={renderTaskItem}
                            keyExtractor={item => item.id}
                            contentContainerStyle={styles.tasksList}
                            showsVerticalScrollIndicator={false}
                            ListEmptyComponent={
                                <View style={styles.emptyState}>
                                    <Text style={styles.emptyText}>No tasks found</Text>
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
                        onPress={() => navigation.navigate('TaskForm', { mode: 'add' })}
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
    summaryCard: {
        margin: SPACING.md,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    summaryItem: {
        flex: 1,
        alignItems: 'center',
    },
    summaryValue: {
        fontSize: FONTS.h3,
        fontWeight: FONTS.weightBold,
        color: COLORS.primary,
    },
    summaryLabel: {
        fontSize: FONTS.caption,
        color: COLORS.textSecondary,
        marginTop: SPACING.xs,
    },
    summaryDivider: {
        width: 1,
        height: 40,
        backgroundColor: COLORS.border,
    },
    tasksList: {
        paddingHorizontal: SPACING.md,
        paddingBottom: 80,
    },
    taskCard: {
        marginBottom: SPACING.md,
    },
    taskHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },
    taskProject: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.xs,
    },
    projectText: {
        fontSize: FONTS.caption,
        color: COLORS.primary,
        fontWeight: FONTS.weightMedium,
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
    taskName: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightSemiBold,
        color: COLORS.textPrimary,
        marginBottom: SPACING.xs,
    },
    taskType: {
        fontSize: FONTS.bodySmall,
        color: COLORS.textSecondary,
        marginBottom: SPACING.sm,
    },
    taskMeta: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SPACING.md,
        marginBottom: SPACING.sm,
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
    taskDescription: {
        fontSize: FONTS.bodySmall,
        color: COLORS.textSecondary,
        fontStyle: 'italic',
        marginTop: SPACING.sm,
    },
    taskActions: {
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

export default TasksScreen;
