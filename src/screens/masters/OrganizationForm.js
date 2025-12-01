import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { COLORS, FONTS, SPACING, SIZES } from '../../constants/theme';
import { createOrganization, updateOrganization } from '../../services/masterDataService';

import { useAuth } from '../../contexts/AuthContext';

const OrganizationForm = ({ navigation, route }) => {
    const { mode, data } = route.params || { mode: 'add', data: null };
    const isEdit = mode === 'edit';
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        name: '',
        code: '',
        contactPerson: '',
        email: '',
        phone: '',
        address: '',
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isEdit && data) {
            setFormData({
                name: data.name || '',
                code: data.code || '',
                contactPerson: data.contactPerson || '',
                email: data.email || '',
                phone: data.phone || '',
                address: data.address || '',
            });
        }
    }, [isEdit, data]);

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Organization Name is required';
        if (!formData.code.trim()) newErrors.code = 'Organization Code is required';
        if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setLoading(true);

        try {
            let result;
            if (isEdit) {
                // Update existing organization
                result = await updateOrganization(data.id, formData, user.uid);
            } else {
                // Create new organization
                result = await createOrganization(formData, user.uid);
            }

            setLoading(false);

            if (result.success) {
                Alert.alert(
                    'Success',
                    `Organization ${isEdit ? 'updated' : 'created'} successfully!`,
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
            Alert.alert('Error', error.message || 'Failed to save organization');
        }
    };

    return (
        <View style={styles.container}>
            <Header
                title={isEdit ? "Edit Organization" : "New Organization"}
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
                            label="Organization Name *"
                            placeholder="e.g. Acme Corp"
                            value={formData.name}
                            onChangeText={(text) => {
                                setFormData({ ...formData, name: text });
                                if (errors.name) setErrors({ ...errors, name: '' });
                            }}
                            error={errors.name}
                            icon="business-outline"
                        />

                        <Input
                            label="Organization Code *"
                            placeholder="e.g. ACME001"
                            value={formData.code}
                            onChangeText={(text) => {
                                setFormData({ ...formData, code: text.toUpperCase() });
                                if (errors.code) setErrors({ ...errors, code: '' });
                            }}
                            error={errors.code}
                            icon="qr-code-outline"
                            autoCapitalize="characters"
                        />

                        <Input
                            label="Contact Person"
                            placeholder="Full Name"
                            value={formData.contactPerson}
                            onChangeText={(text) => setFormData({ ...formData, contactPerson: text })}
                            icon="person-outline"
                        />

                        <Input
                            label="Email Address"
                            placeholder="contact@company.com"
                            value={formData.email}
                            onChangeText={(text) => setFormData({ ...formData, email: text })}
                            error={errors.email}
                            icon="mail-outline"
                            keyboardType="email-address"
                        />

                        <Input
                            label="Phone Number"
                            placeholder="+91 12345 67890"
                            value={formData.phone}
                            onChangeText={(text) => setFormData({ ...formData, phone: text })}
                            icon="call-outline"
                            keyboardType="phone-pad"
                        />

                        <Input
                            label="Address"
                            placeholder="Full Office Address"
                            value={formData.address}
                            onChangeText={(text) => setFormData({ ...formData, address: text })}
                            icon="location-outline"
                            multiline
                            numberOfLines={3}
                            style={{ height: 100, textAlignVertical: 'top' }}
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
    buttonContainer: {
        flexDirection: 'row',
        marginTop: SPACING.lg,
    },
});

export default OrganizationForm;
