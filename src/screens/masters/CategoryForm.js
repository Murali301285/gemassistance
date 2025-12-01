import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { COLORS, FONTS, SPACING, SIZES } from '../../constants/theme';
import { createCategory, updateCategory } from '../../services/masterDataService';
import { useAuth } from '../../contexts/AuthContext';

const CategoryForm = ({ navigation, route }) => {
    const { mode, data } = route.params || { mode: 'add', data: null };
    const isEdit = mode === 'edit';
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        name: '',
        code: '',
        remarks: '',
        description: '',
        icon: '',
        color: '',
        sortOrder: 0,
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isEdit && data) {
            setFormData({
                name: data.name || '',
                code: data.code || '',
                remarks: data.remarks || '',
                description: data.description || '',
                icon: data.icon || '',
                color: data.color || '',
                sortOrder: data.sortOrder || 0,
            });
        }
    }, [isEdit, data]);

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Category Name is required';
        if (!formData.code.trim()) newErrors.code = 'Category Code is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setLoading(true);

        try {
            let result;
            if (isEdit) {
                result = await updateCategory(data.id, formData, user.uid);
            } else {
                result = await createCategory(formData, user.uid);
            }

            setLoading(false);

            if (result.success) {
                Alert.alert(
                    'Success',
                    `Category ${isEdit ? 'updated' : 'created'} successfully!`,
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
            Alert.alert('Error', error.message || 'Failed to save category');
        }
    };

    return (
        <View style={styles.container}>
            <Header
                title={isEdit ? "Edit Category" : "New Category"}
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
                            label="Category Name *"
                            placeholder="e.g. Travel"
                            value={formData.name}
                            onChangeText={(text) => {
                                setFormData({ ...formData, name: text });
                                if (errors.name) setErrors({ ...errors, name: '' });
                            }}
                            error={errors.name}
                            icon="pricetag-outline"
                        />

                        <Input
                            label="Category Code *"
                            placeholder="e.g. TRAVEL"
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
                            label="Description"
                            placeholder="Describe this category"
                            value={formData.description}
                            onChangeText={(text) => setFormData({ ...formData, description: text })}
                            icon="document-text-outline"
                            multiline
                            numberOfLines={2}
                            style={{ height: 80, textAlignVertical: 'top' }}
                        />

                        <Input
                            label="Remarks"
                            placeholder="Additional notes"
                            value={formData.remarks}
                            onChangeText={(text) => setFormData({ ...formData, remarks: text })}
                            icon="chatbox-outline"
                        />

                        <Input
                            label="Icon Name (Ionicons)"
                            placeholder="e.g. airplane-outline"
                            value={formData.icon}
                            onChangeText={(text) => setFormData({ ...formData, icon: text })}
                            icon="sparkles-outline"
                        />

                        <Input
                            label="Color Code"
                            placeholder="#FF6B35"
                            value={formData.color}
                            onChangeText={(text) => setFormData({ ...formData, color: text })}
                            icon="color-palette-outline"
                        />

                        <Input
                            label="Sort Order"
                            placeholder="0"
                            value={formData.sortOrder.toString()}
                            onChangeText={(text) => setFormData({ ...formData, sortOrder: parseInt(text) || 0 })}
                            icon="reorder-three-outline"
                            keyboardType="numeric"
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

export default CategoryForm;
