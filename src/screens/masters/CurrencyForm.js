import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { COLORS, FONTS, SPACING, SIZES } from '../../constants/theme';
import { createCurrency, updateCurrency } from '../../services/masterDataService';
import { useAuth } from '../../contexts/AuthContext';

const CurrencyForm = ({ navigation, route }) => {
    const { mode, data } = route.params || { mode: 'add', data: null };
    const isEdit = mode === 'edit';
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        name: '',
        code: '',
        symbol: '',
        exchangeRate: '',
        isDefault: false,
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isEdit && data) {
            setFormData({
                name: data.name || '',
                code: data.code || '',
                symbol: data.symbol || '',
                exchangeRate: data.exchangeRate?.toString() || '',
                isDefault: data.isDefault || false,
            });
        }
    }, [isEdit, data]);

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Currency Name is required';
        if (!formData.code.trim()) newErrors.code = 'Currency Code is required';
        if (!formData.symbol.trim()) newErrors.symbol = 'Currency Symbol is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setLoading(true);

        try {
            const submitData = {
                ...formData,
                exchangeRate: formData.exchangeRate ? parseFloat(formData.exchangeRate) : null,
                exchangeRateDate: formData.exchangeRate ? new Date() : null,
            };

            let result;
            if (isEdit) {
                result = await updateCurrency(data.id, submitData, user.uid);
            } else {
                result = await createCurrency(submitData, user.uid);
            }

            setLoading(false);

            if (result.success) {
                Alert.alert(
                    'Success',
                    `Currency ${isEdit ? 'updated' : 'created'} successfully!`,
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
            Alert.alert('Error', error.message || 'Failed to save currency');
        }
    };

    return (
        <View style={styles.container}>
            <Header
                title={isEdit ? "Edit Currency" : "New Currency"}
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
                            label="Currency Name *"
                            placeholder="e.g. Indian Rupee"
                            value={formData.name}
                            onChangeText={(text) => {
                                setFormData({ ...formData, name: text });
                                if (errors.name) setErrors({ ...errors, name: '' });
                            }}
                            error={errors.name}
                            icon="cash-outline"
                        />

                        <Input
                            label="Currency Code (ISO 4217) *"
                            placeholder="e.g. INR"
                            value={formData.code}
                            onChangeText={(text) => {
                                setFormData({ ...formData, code: text.toUpperCase() });
                                if (errors.code) setErrors({ ...errors, code: '' });
                            }}
                            error={errors.code}
                            icon="qr-code-outline"
                            autoCapitalize="characters"
                            maxLength={3}
                        />

                        <Input
                            label="Currency Symbol *"
                            placeholder="e.g. ₹"
                            value={formData.symbol}
                            onChangeText={(text) => {
                                setFormData({ ...formData, symbol: text });
                                if (errors.symbol) setErrors({ ...errors, symbol: '' });
                            }}
                            error={errors.symbol}
                            icon="logo-usd"
                            maxLength={3}
                        />

                        <Input
                            label="Exchange Rate (to Base Currency)"
                            placeholder="e.g. 1.0 or 83.5"
                            value={formData.exchangeRate}
                            onChangeText={(text) => setFormData({ ...formData, exchangeRate: text })}
                            icon="swap-horizontal-outline"
                            keyboardType="decimal-pad"
                        />

                        <TouchableOpacity
                            style={styles.checkboxContainer}
                            onPress={() => setFormData({ ...formData, isDefault: !formData.isDefault })}
                        >
                            <View style={[styles.checkbox, formData.isDefault && styles.checkboxChecked]}>
                                {formData.isDefault && (
                                    <Ionicons name="checkmark" size={18} color={COLORS.white} />
                                )}
                            </View>
                            <View style={styles.checkboxLabel}>
                                <Text style={styles.checkboxText}>Set as Default Currency</Text>
                                <Text style={styles.checkboxHint}>This will be the default currency for your organization</Text>
                            </View>
                        </TouchableOpacity>

                        <View style={styles.infoBox}>
                            <Ionicons name="information-circle" size={20} color={COLORS.info} />
                            <Text style={styles.infoText}>
                                Use ISO 4217 currency codes (e.g., INR, USD, EUR, GBP)
                            </Text>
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
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: SPACING.md,
        padding: SPACING.sm,
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusSM,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: SIZES.radiusXS,
        borderWidth: 2,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: SPACING.sm,
    },
    checkboxChecked: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    checkboxLabel: {
        flex: 1,
    },
    checkboxText: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightMedium,
        color: COLORS.textPrimary,
        marginBottom: 2,
    },
    checkboxHint: {
        fontSize: FONTS.caption,
        color: COLORS.textSecondary,
    },
    infoBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.info + '10',
        padding: SPACING.sm,
        borderRadius: SIZES.radiusSM,
        marginBottom: SPACING.md,
    },
    infoText: {
        flex: 1,
        fontSize: FONTS.caption,
        color: COLORS.info,
        marginLeft: SPACING.xs,
    },
    buttonContainer: {
        flexDirection: 'row',
        marginTop: SPACING.lg,
    },
});

export default CurrencyForm;
