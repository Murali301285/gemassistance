import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';
import Input from '../components/Input';
import Button from '../components/Button';
import DatePicker from '../components/DatePicker';
import { COLORS, FONTS, SPACING, SIZES } from '../constants/theme';
import { createAdvance, getCurrencies } from '../services/masterDataService';
import { useAuth } from '../contexts/AuthContext';

const AdvanceRequestForm = ({ navigation }) => {
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        amount: '',
        currencyId: '',
        currencyCode: '',
        purpose: '',
        paymentMethod: 'Bank Transfer',
        dateNeeded: new Date().toISOString().split('T')[0],
    });

    const [currencies, setCurrencies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(true);
    const [errors, setErrors] = useState({});
    const [showCurrencyModal, setShowCurrencyModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);

    useEffect(() => {
        fetchMasterData();
    }, []);

    const fetchMasterData = async () => {
        setLoadingData(true);
        try {
            const result = await getCurrencies();
            if (result.success) {
                setCurrencies(result.data);
                const defaultCurr = result.data.find(c => c.isDefault);
                if (defaultCurr) {
                    setFormData(prev => ({
                        ...prev,
                        currencyId: defaultCurr.id,
                        currencyCode: defaultCurr.code
                    }));
                }
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to load currencies');
        }
        setLoadingData(false);
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.amount) newErrors.amount = 'Amount is required';
        if (!formData.currencyId) newErrors.currency = 'Currency is required';
        if (!formData.purpose.trim()) newErrors.purpose = 'Purpose is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setLoading(true);

        try {
            const advanceData = {
                ...formData,
                amount: parseFloat(formData.amount),
                status: 'Requested',
                requestedAt: new Date().toISOString(),
            };

            // Remove UI-only fields
            delete advanceData.currencyCode;

            const result = await createAdvance(advanceData, user.uid);

            if (result.success) {
                Alert.alert(
                    'Success',
                    'Advance request submitted successfully!',
                    [{ text: 'OK', onPress: () => navigation.goBack() }]
                );
            } else {
                Alert.alert('Error', result.error || 'Failed to submit request');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', error.message || 'An unexpected error occurred');
        } finally {
            setLoading(false);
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
                title="Request Advance"
                showBack={true}
                onBackPress={() => navigation.goBack()}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.content}>
                    <View style={styles.formCard}>
                        <View style={styles.row}>
                            <View style={{ flex: 2, marginRight: SPACING.sm }}>
                                <Input
                                    label="Amount *"
                                    placeholder="0.00"
                                    value={formData.amount}
                                    onChangeText={(text) => {
                                        setFormData({ ...formData, amount: text });
                                        if (errors.amount) setErrors({ ...errors, amount: '' });
                                    }}
                                    keyboardType="numeric"
                                    error={errors.amount}
                                    icon="cash-outline"
                                />
                            </View>
                            <View style={{ flex: 1, marginLeft: SPACING.sm }}>
                                {renderSelectButton(
                                    "Currency *",
                                    formData.currencyCode,
                                    "INR",
                                    () => setShowCurrencyModal(true),
                                    errors.currency
                                )}
                            </View>
                        </View>

                        <Input
                            label="Purpose *"
                            placeholder="Reason for advance..."
                            value={formData.purpose}
                            onChangeText={(text) => setFormData({ ...formData, purpose: text })}
                            icon="document-text-outline"
                            multiline
                            numberOfLines={3}
                            style={{ height: 80, textAlignVertical: 'top' }}
                            error={errors.purpose}
                        />

                        {renderSelectButton(
                            "Payment Method",
                            formData.paymentMethod,
                            "Select Method",
                            () => setShowPaymentModal(true)
                        )}

                        <DatePicker
                            label="Date Needed By"
                            value={formData.dateNeeded}
                            onChange={(date) => setFormData({ ...formData, dateNeeded: date })}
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
                                title="Submit Request"
                                onPress={handleSubmit}
                                loading={loading}
                                variant="primary"
                                style={{ flex: 1 }}
                            />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Currency Modal */}
            <Modal
                visible={showCurrencyModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowCurrencyModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowCurrencyModal(false)}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Select Currency</Text>
                        <ScrollView style={styles.modalList}>
                            {currencies.map((item) => (
                                <TouchableOpacity
                                    key={item.id}
                                    style={styles.modalItem}
                                    onPress={() => {
                                        setFormData({ ...formData, currencyId: item.id, currencyCode: item.code });
                                        setShowCurrencyModal(false);
                                        if (errors.currency) setErrors({ ...errors, currency: '' });
                                    }}
                                >
                                    <Text style={styles.modalItemText}>{item.code} - {item.name}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Payment Method Modal */}
            <Modal
                visible={showPaymentModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowPaymentModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowPaymentModal(false)}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Select Payment Method</Text>
                        <ScrollView style={styles.modalList}>
                            {['Bank Transfer', 'Cash', 'Cheque'].map((method) => (
                                <TouchableOpacity
                                    key={method}
                                    style={styles.modalItem}
                                    onPress={() => {
                                        setFormData({ ...formData, paymentMethod: method });
                                        setShowPaymentModal(false);
                                    }}
                                >
                                    <Text style={styles.modalItemText}>{method}</Text>
                                    {formData.paymentMethod === method && (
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
});

export default AdvanceRequestForm;
