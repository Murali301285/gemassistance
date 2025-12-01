import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { COLORS, FONTS, SPACING, SIZES } from '../../constants/theme';
import { createProject, updateProject, getOrganizations } from '../../services/masterDataService';
import { useAuth } from '../../contexts/AuthContext';

const PROJECT_STATUSES = [
    'Active',
    'Completed',
    'In Progress',
    'Parked',
    'Not Started',
    'Not Applicable'
];

const ProjectForm = ({ navigation, route }) => {
    const { mode, data } = route.params || { mode: 'add', data: null };
    const isEdit = mode === 'edit';
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        name: '',
        code: '',
        organizationId: '',
        organizationName: '',
        description: '',
        startDate: '',
        endDate: '',
        status: 'Not Started',
    });

    const [organizations, setOrganizations] = useState([]);
    const [loadingOrgs, setLoadingOrgs] = useState(false);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showOrgModal, setShowOrgModal] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);

    useEffect(() => {
        fetchOrganizations();
        if (isEdit && data) {
            setFormData({
                name: data.name || '',
                code: data.code || '',
                organizationId: data.organizationId || '',
                organizationName: data.organizationName || '', // You might need to find this from the org list if not stored
                description: data.description || '',
                startDate: data.startDate || '',
                endDate: data.endDate || '',
                status: data.status || 'Not Started',
            });
        }
    }, [isEdit, data]);

    const fetchOrganizations = async () => {
        setLoadingOrgs(true);
        const result = await getOrganizations();
        if (result.success) {
            setOrganizations(result.data);

            // If editing, try to find the organization name if we only have ID
            if (isEdit && data && data.organizationId && !data.organizationName) {
                const org = result.data.find(o => o.id === data.organizationId);
                if (org) {
                    setFormData(prev => ({ ...prev, organizationName: org.name }));
                }
            }
        } else {
            Alert.alert('Error', 'Failed to load organizations');
        }
        setLoadingOrgs(false);
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Project Name is required';
        if (!formData.code.trim()) newErrors.code = 'Project Code is required';
        if (!formData.organizationId) newErrors.organization = 'Organization is required';

        // Basic date validation (YYYY-MM-DD)
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (formData.startDate && !dateRegex.test(formData.startDate)) {
            newErrors.startDate = 'Format: YYYY-MM-DD';
        }
        if (formData.endDate && !dateRegex.test(formData.endDate)) {
            newErrors.endDate = 'Format: YYYY-MM-DD';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setLoading(true);

        try {
            let result;
            if (isEdit) {
                result = await updateProject(data.id, formData, user.uid);
            } else {
                result = await createProject(formData, user.uid);
            }

            setLoading(false);

            if (result.success) {
                Alert.alert(
                    'Success',
                    `Project ${isEdit ? 'updated' : 'created'} successfully!`,
                    [{ text: 'OK', onPress: () => navigation.goBack() }]
                );
            } else {
                Alert.alert('Error', result.error || 'Something went wrong');
            }
        } catch (error) {
            setLoading(false);
            Alert.alert('Error', error.message || 'Failed to save project');
        }
    };

    return (
        <View style={styles.container}>
            <Header
                title={isEdit ? "Edit Project" : "New Project"}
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
                            label="Project Name *"
                            placeholder="e.g. Website Redesign"
                            value={formData.name}
                            onChangeText={(text) => {
                                setFormData({ ...formData, name: text });
                                if (errors.name) setErrors({ ...errors, name: '' });
                            }}
                            error={errors.name}
                            icon="folder-outline"
                        />

                        <Input
                            label="Project Code *"
                            placeholder="e.g. PROJ001"
                            value={formData.code}
                            onChangeText={(text) => {
                                setFormData({ ...formData, code: text.toUpperCase() });
                                if (errors.code) setErrors({ ...errors, code: '' });
                            }}
                            error={errors.code}
                            icon="qr-code-outline"
                            autoCapitalize="characters"
                        />

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Organization *</Text>
                            <TouchableOpacity
                                style={[styles.selectButton, errors.organization && styles.selectButtonError]}
                                onPress={() => setShowOrgModal(true)}
                            >
                                <Ionicons name="business-outline" size={20} color={COLORS.textSecondary} />
                                <Text style={[styles.selectButtonText, !formData.organizationName && styles.placeholder]}>
                                    {formData.organizationName || 'Select Organization'}
                                </Text>
                                <Ionicons name="chevron-down" size={20} color={COLORS.textSecondary} />
                            </TouchableOpacity>
                            {errors.organization && (
                                <Text style={styles.errorText}>{errors.organization}</Text>
                            )}
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Status</Text>
                            <TouchableOpacity
                                style={styles.selectButton}
                                onPress={() => setShowStatusModal(true)}
                            >
                                <Ionicons name="flag-outline" size={20} color={COLORS.textSecondary} />
                                <Text style={styles.selectButtonText}>
                                    {formData.status}
                                </Text>
                                <Ionicons name="chevron-down" size={20} color={COLORS.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        <Input
                            label="Description"
                            placeholder="Project description and goals"
                            value={formData.description}
                            onChangeText={(text) => setFormData({ ...formData, description: text })}
                            icon="document-text-outline"
                            multiline
                            numberOfLines={3}
                            style={{ height: 100, textAlignVertical: 'top' }}
                        />

                        <View style={styles.row}>
                            <View style={{ flex: 1, marginRight: SPACING.sm }}>
                                <Input
                                    label="Start Date"
                                    placeholder="YYYY-MM-DD"
                                    value={formData.startDate}
                                    onChangeText={(text) => setFormData({ ...formData, startDate: text })}
                                    icon="calendar-outline"
                                    error={errors.startDate}
                                />
                            </View>
                            <View style={{ flex: 1, marginLeft: SPACING.sm }}>
                                <Input
                                    label="End Date"
                                    placeholder="YYYY-MM-DD"
                                    value={formData.endDate}
                                    onChangeText={(text) => setFormData({ ...formData, endDate: text })}
                                    icon="calendar-outline"
                                    error={errors.endDate}
                                />
                            </View>
                        </View>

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

            {/* Organization Selection Modal */}
            <Modal
                visible={showOrgModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowOrgModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowOrgModal(false)}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Select Organization</Text>
                        {loadingOrgs ? (
                            <ActivityIndicator size="large" color={COLORS.primary} />
                        ) : (
                            <ScrollView style={styles.modalList}>
                                {organizations.length === 0 ? (
                                    <Text style={styles.emptyText}>No organizations found. Please create one first.</Text>
                                ) : (
                                    organizations.map((org) => (
                                        <TouchableOpacity
                                            key={org.id}
                                            style={styles.modalItem}
                                            onPress={() => {
                                                setFormData({
                                                    ...formData,
                                                    organizationId: org.id,
                                                    organizationName: org.name
                                                });
                                                setShowOrgModal(false);
                                                if (errors.organization) setErrors({ ...errors, organization: '' });
                                            }}
                                        >
                                            <Text style={styles.modalItemText}>{org.name}</Text>
                                            {formData.organizationId === org.id && (
                                                <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                                            )}
                                        </TouchableOpacity>
                                    ))
                                )}
                            </ScrollView>
                        )}
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Status Selection Modal */}
            <Modal
                visible={showStatusModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowStatusModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowStatusModal(false)}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Select Status</Text>
                        <ScrollView style={styles.modalList}>
                            {PROJECT_STATUSES.map((status) => (
                                <TouchableOpacity
                                    key={status}
                                    style={styles.modalItem}
                                    onPress={() => {
                                        setFormData({ ...formData, status: status });
                                        setShowStatusModal(false);
                                    }}
                                >
                                    <Text style={styles.modalItemText}>{status}</Text>
                                    {formData.status === status && (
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
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: SIZES.radiusSM,
        padding: SPACING.md,
        backgroundColor: COLORS.white,
        gap: SPACING.sm,
    },
    selectButtonError: {
        borderColor: COLORS.error,
    },
    selectButtonText: {
        flex: 1,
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
    buttonContainer: {
        flexDirection: 'row',
        marginTop: SPACING.lg,
    },
    row: {
        flexDirection: 'row',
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
    emptyText: {
        textAlign: 'center',
        color: COLORS.textSecondary,
        padding: SPACING.lg,
    },
});

export default ProjectForm;
