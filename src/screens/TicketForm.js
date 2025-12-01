import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';
import Input from '../components/Input';
import Button from '../components/Button';
import { COLORS, FONTS, SPACING, SIZES } from '../constants/theme';
import { createTicket, updateTicket } from '../services/masterDataService';
import { useAuth } from '../contexts/AuthContext';

const TicketForm = ({ navigation, route }) => {
    const { mode, data } = route.params || { mode: 'add', data: null };
    const isEdit = mode === 'edit';
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        ticketType: '',
        description: '',
        priority: 'Medium',
        expectedCompletion: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showTypeModal, setShowTypeModal] = useState(false);
    const [showPriorityModal, setShowPriorityModal] = useState(false);

    const ticketTypes = ['Bug Report', 'Feature Request', 'Technical Support', 'General Inquiry', 'Other'];
    const priorities = ['High', 'Medium', 'Low'];

    useEffect(() => {
        if (isEdit && data) {
            setFormData({
                ticketType: data.ticketType || '',
                description: data.description || '',
                priority: data.priority || 'Medium',
                expectedCompletion: data.expectedCompletion?.split('T')[0] || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            });
        }
    }, [isEdit, data]);

    const validate = () => {
        const newErrors = {};
        if (!formData.ticketType.trim()) newErrors.ticketType = 'Ticket Type is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (!formData.expectedCompletion) newErrors.expectedCompletion = 'Expected Completion Date is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setLoading(true);

        try {
            let result;
            const ticketData = {
                ...formData,
                userId: user.uid,
            };

            if (isEdit) {
                result = await updateTicket(data.id, ticketData, user.uid);
            } else {
                result = await createTicket(ticketData, user.uid);
            }

            setLoading(false);

            if (result.success) {
                Alert.alert(
                    'Success',
                    `Ticket ${isEdit ? 'updated' : 'created'} successfully!`,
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
            Alert.alert('Error', error.message || 'Failed to save ticket');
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

    return (
        <View style={styles.container}>
            <Header
                title={isEdit ? "Edit Ticket" : "New Ticket"}
                showBack={true}
                onBackPress={() => navigation.goBack()}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.content}>
                    <View style={styles.formCard}>
                        {renderSelectButton(
                            "Ticket Type *",
                            formData.ticketType,
                            "Select Type",
                            () => setShowTypeModal(true),
                            errors.ticketType
                        )}

                        <Input
                            label="Description *"
                            placeholder="Describe the issue or request..."
                            value={formData.description}
                            onChangeText={(text) => {
                                setFormData({ ...formData, description: text });
                                if (errors.description) setErrors({ ...errors, description: '' });
                            }}
                            error={errors.description}
                            icon="document-text-outline"
                            multiline
                            numberOfLines={5}
                            style={{ height: 120, textAlignVertical: 'top' }}
                        />

                        {renderSelectButton(
                            "Priority",
                            formData.priority,
                            "Select Priority",
                            () => setShowPriorityModal(true)
                        )}

                        <Input
                            label="Expected Completion Date *"
                            placeholder="YYYY-MM-DD"
                            value={formData.expectedCompletion}
                            onChangeText={(text) => {
                                setFormData({ ...formData, expectedCompletion: text });
                                if (errors.expectedCompletion) setErrors({ ...errors, expectedCompletion: '' });
                            }}
                            error={errors.expectedCompletion}
                            icon="calendar-outline"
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
                        <Text style={styles.modalTitle}>Select Ticket Type</Text>
                        <ScrollView style={styles.modalList}>
                            {ticketTypes.map((type) => (
                                <TouchableOpacity
                                    key={type}
                                    style={styles.modalItem}
                                    onPress={() => {
                                        setFormData({ ...formData, ticketType: type });
                                        setShowTypeModal(false);
                                        if (errors.ticketType) setErrors({ ...errors, ticketType: '' });
                                    }}
                                >
                                    <Text style={styles.modalItemText}>{type}</Text>
                                    {formData.ticketType === type && (
                                        <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Priority Modal */}
            <Modal
                visible={showPriorityModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowPriorityModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowPriorityModal(false)}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Select Priority</Text>
                        <ScrollView style={styles.modalList}>
                            {priorities.map((priority) => (
                                <TouchableOpacity
                                    key={priority}
                                    style={styles.modalItem}
                                    onPress={() => {
                                        setFormData({ ...formData, priority });
                                        setShowPriorityModal(false);
                                    }}
                                >
                                    <Text style={styles.modalItemText}>{priority}</Text>
                                    {formData.priority === priority && (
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
    buttonContainer: {
        flexDirection: 'row',
        marginTop: SPACING.lg,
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
});

export default TicketForm;
