import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';
import Input from '../components/Input';
import Button from '../components/Button';
import DatePicker from '../components/DatePicker';
import TimePicker from '../components/TimePicker';
import { COLORS, FONTS, SPACING, SIZES } from '../constants/theme';
import { createTask, updateTask, getProjects } from '../services/masterDataService';
import { useAuth } from '../contexts/AuthContext';

const TaskForm = ({ navigation, route }) => {
    const { mode, data } = route.params || { mode: 'add', data: null };
    const isEdit = mode === 'edit';
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        taskName: '',
        taskType: '',
        projectId: '',
        projectName: '',
        date: new Date().toISOString().split('T')[0],
        startTime: '',
        endTime: '',
        totalHours: '',
        description: '',
    });

    const [projects, setProjects] = useState([]);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(true);
    const [showProjectModal, setShowProjectModal] = useState(false);
    const [showTypeModal, setShowTypeModal] = useState(false);

    const taskTypes = ['Development', 'Testing', 'Design', 'Meeting', 'Documentation', 'Other'];

    useEffect(() => {
        fetchProjects();
    }, []);

    useEffect(() => {
        if (isEdit && data) {
            setFormData({
                taskName: data.taskName || '',
                taskType: data.taskType || '',
                projectId: data.projectId || '',
                projectName: data.projectName || '',
                date: data.date || new Date().toISOString().split('T')[0],
                startTime: data.startTime || '',
                endTime: data.endTime || '',
                totalHours: data.totalHours?.toString() || '',
                description: data.description || '',
            });
        }
    }, [isEdit, data]);

    const fetchProjects = async () => {
        setLoadingData(true);
        try {
            const result = await getProjects();
            if (result.success) {
                setProjects(result.data);
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to load projects');
        }
        setLoadingData(false);
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.taskName.trim()) newErrors.taskName = 'Task Name is required';
        if (!formData.taskType) newErrors.taskType = 'Task Type is required';
        if (!formData.date) newErrors.date = 'Date is required';
        if (!formData.startTime) newErrors.startTime = 'Start Time is required';
        if (!formData.endTime) newErrors.endTime = 'End Time is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const calculateHours = (start, end) => {
        if (!start || !end) return '';

        const [startH, startM] = start.split(':').map(Number);
        const [endH, endM] = end.split(':').map(Number);

        const startMinutes = startH * 60 + startM;
        const endMinutes = endH * 60 + endM;

        let diff = endMinutes - startMinutes;
        if (diff < 0) diff += 24 * 60; // Handle overnight

        return (diff / 60).toFixed(2);
    };

    useEffect(() => {
        const hours = calculateHours(formData.startTime, formData.endTime);
        if (hours && hours !== formData.totalHours) {
            setFormData(prev => ({ ...prev, totalHours: hours }));
        }
    }, [formData.startTime, formData.endTime]);

    const handleSubmit = async () => {
        if (!validate()) return;

        setLoading(true);

        try {
            let result;
            const taskData = {
                ...formData,
                totalHours: parseFloat(formData.totalHours),
                userId: user.uid,
            };

            // Remove UI-only fields
            delete taskData.projectName;

            if (isEdit) {
                result = await updateTask(data.id, taskData, user.uid);
            } else {
                result = await createTask(taskData, user.uid);
            }

            setLoading(false);

            if (result.success) {
                Alert.alert(
                    'Success',
                    `Task ${isEdit ? 'updated' : 'created'} successfully!`,
                    [
                        {
                            text: 'OK',
                            onPress: () => navigation.goBack()
                        }
                    ]
                );
            } else {
                Alert.alert('Error', result.error || 'Something went wrong');
            }
        } catch (error) {
            setLoading(false);
            Alert.alert('Error', error.message || 'Failed to save task');
        }
    };

    const renderSelectButton = (label, value, placeholder, onPress, error) => (
        <View style={styles.inputGroup}>
            <Text style={styles.label}>{label}</Text>
            <TouchableOpacity
                style={[styles.selectButton, error && styles.selectButtonError]}
                onPress={onPress}
            >
                <Text style={[styles.selectButtonText, !value && styles.placeholder]}>
                    {value || placeholder}
                </Text>
                <Ionicons name="chevron-down" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );

    if (loadingData) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Header
                title={isEdit ? "Edit Task" : "New Task"}
                showBack={true}
                onBackPress={() => navigation.goBack()}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.content}>
                    <View style={styles.formCard}>
                        <Input
                            label="Task Name *"
                            placeholder="e.g. Implement login feature"
                            value={formData.taskName}
                            onChangeText={(text) => {
                                setFormData({ ...formData, taskName: text });
                                if (errors.taskName) setErrors({ ...errors, taskName: '' });
                            }}
                            error={errors.taskName}
                            icon="clipboard-outline"
                        />

                        {renderSelectButton(
                            "Task Type *",
                            formData.taskType,
                            "Select Type",
                            () => setShowTypeModal(true),
                            errors.taskType
                        )}

                        {renderSelectButton(
                            "Project",
                            formData.projectName,
                            "Select Project (Optional)",
                            () => setShowProjectModal(true)
                        )}

                        <DatePicker
                            label="Date *"
                            value={formData.date}
                            onChange={(date) => {
                                setFormData({ ...formData, date });
                                if (errors.date) setErrors({ ...errors, date: '' });
                            }}
                            error={errors.date}
                        />

                        <View style={styles.row}>
                            <View style={{ flex: 1, marginRight: SPACING.sm }}>
                                <TimePicker
                                    label="Start Time *"
                                    value={formData.startTime}
                                    onChange={(time) => {
                                        setFormData({ ...formData, startTime: time });
                                        if (errors.startTime) setErrors({ ...errors, startTime: '' });
                                    }}
                                    error={errors.startTime}
                                />
                            </View>
                            <View style={{ flex: 1, marginLeft: SPACING.sm }}>
                                <TimePicker
                                    label="End Time *"
                                    value={formData.endTime}
                                    onChange={(time) => {
                                        setFormData({ ...formData, endTime: time });
                                        if (errors.endTime) setErrors({ ...errors, endTime: '' });
                                    }}
                                    error={errors.endTime}
                                />
                            </View>
                        </View>

                        <Input
                            label="Total Hours"
                            placeholder="Auto-calculated"
                            value={formData.totalHours}
                            editable={false}
                            icon="hourglass-outline"
                            style={{ backgroundColor: COLORS.background }}
                        />

                        <Input
                            label="Description"
                            placeholder="What did you work on?"
                            value={formData.description}
                            onChangeText={(text) => setFormData({ ...formData, description: text })}
                            icon="document-text-outline"
                            multiline
                            numberOfLines={3}
                            style={{ height: 80, textAlignVertical: 'top' }}
                        />

                        <View style={styles.buttonContainer}>
                            <Button
                                title="Cancel"
                                onPress={() => navigation.goBack()}
                                variant="outline"
                                style={{ flex: 1 }}
                            />
                            <View style={{ width: SPACING.md }} />
                            <Button
                                title={isEdit ? "Update" : "Create"}
                                onPress={handleSubmit}
                                loading={loading}
                                variant="primary"
                                style={{ flex: 1 }}
                            />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Type Modal */}
            <Modal
                visible={showTypeModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowTypeModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowTypeModal(false)}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Select Task Type</Text>
                        <ScrollView style={styles.modalList}>
                            {taskTypes.map((type) => (
                                <TouchableOpacity
                                    key={type}
                                    style={styles.modalItem}
                                    onPress={() => {
                                        setFormData({ ...formData, taskType: type });
                                        setShowTypeModal(false);
                                        if (errors.taskType) setErrors({ ...errors, taskType: '' });
                                    }}
                                >
                                    <Text style={styles.modalItemText}>{type}</Text>
                                    {formData.taskType === type && (
                                        <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Project Modal */}
            <Modal
                visible={showProjectModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowProjectModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowProjectModal(false)}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Select Project</Text>
                        <ScrollView style={styles.modalList}>
                            {projects.map((project) => (
                                <TouchableOpacity
                                    key={project.id}
                                    style={styles.modalItem}
                                    onPress={() => {
                                        setFormData({ ...formData, projectId: project.id, projectName: project.name });
                                        setShowProjectModal(false);
                                    }}
                                >
                                    <View>
                                        <Text style={styles.modalItemText}>{project.name}</Text>
                                        {project.code && <Text style={styles.modalItemSubText}>{project.code}</Text>}
                                    </View>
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
        padding: SPACING.md,
    },
    formCard: {
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusMD,
        padding: SPACING.lg,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
            },
            android: {
                elevation: 3,
            },
            web: {
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            },
        }),
    },
    inputGroup: {
        marginBottom: SPACING.md,
    },
    label: {
        fontSize: FONTS.bodySmall,
        fontWeight: FONTS.weightMedium,
        color: COLORS.textPrimary,
        marginBottom: SPACING.xs,
    },
    selectButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: SIZES.radiusSM,
        padding: SPACING.md,
        backgroundColor: COLORS.white,
    },
    selectButtonError: {
        borderColor: COLORS.error,
    },
    selectButtonText: {
        fontSize: FONTS.body,
        color: COLORS.textPrimary,
    },
    placeholder: {
        color: COLORS.textLight,
    },
    errorText: {
        fontSize: FONTS.caption,
        color: COLORS.error,
        marginTop: SPACING.xs,
    },
    row: {
        flexDirection: 'row',
    },
    buttonContainer: {
        flexDirection: 'row',
        marginTop: SPACING.lg,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: SIZES.radiusLG,
        borderTopRightRadius: SIZES.radiusLG,
        padding: SPACING.lg,
        maxHeight: '70%',
    },
    modalTitle: {
        fontSize: FONTS.h5,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
        marginBottom: SPACING.md,
    },
    modalList: {
        maxHeight: 400,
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
    modalItemSubText: {
        fontSize: FONTS.caption,
        color: COLORS.textSecondary,
    },
});

export default TaskForm;
