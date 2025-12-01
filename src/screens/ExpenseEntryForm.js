import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity, Modal, ActivityIndicator, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import Header from '../components/Header';
import Input from '../components/Input';
import Button from '../components/Button';
import DatePicker from '../components/DatePicker';
import { COLORS, FONTS, SPACING, SIZES } from '../constants/theme';
import {
    createExpense,
    getActivities,
    getCategories,
    getCurrencies,
    getProjects,
    getOrganizations,
} from '../services/masterDataService';
import { useAuth } from '../contexts/AuthContext';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const ExpenseEntryForm = ({ navigation }) => {
    const { user } = useAuth();

    // Form State
    const [formData, setFormData] = useState({
        activityId: '',
        activityName: '',
        categoryId: '',
        categoryName: '',
        currencyId: '',
        currencyCode: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        projectId: '',
        projectName: '',
        organizationId: '',
        organizationName: '',
        remarks: '',
        file: null, // { uri, name, type, size }
    });

    // Data State
    const [activities, setActivities] = useState([]);
    const [categories, setCategories] = useState([]);
    const [currencies, setCurrencies] = useState([]);
    const [projects, setProjects] = useState([]);
    const [organizations, setOrganizations] = useState([]);

    // UI State
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(true);
    const [errors, setErrors] = useState({});

    // Modals
    const [showActivityModal, setShowActivityModal] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showCurrencyModal, setShowCurrencyModal] = useState(false);
    const [showProjectModal, setShowProjectModal] = useState(false);
    const [showOrgModal, setShowOrgModal] = useState(false);

    useEffect(() => {
        fetchMasterData();
    }, []);

    const fetchMasterData = async () => {
        setLoadingData(true);
        try {
            const [acts, cats, currs, projs, orgs] = await Promise.all([
                getActivities(),
                getCategories(),
                getCurrencies(),
                getProjects(),
                getOrganizations()
            ]);

            if (acts.success) setActivities(acts.data);
            if (cats.success) setCategories(cats.data);
            if (currs.success) {
                setCurrencies(currs.data);
                // Set default currency
                const defaultCurr = currs.data.find(c => c.isDefault);
                if (defaultCurr) {
                    setFormData(prev => ({
                        ...prev,
                        currencyId: defaultCurr.id,
                        currencyCode: defaultCurr.code
                    }));
                }
            }
            if (projs.success) setProjects(projs.data);
            if (orgs.success) setOrganizations(orgs.data);

        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to load master data');
        }
        setLoadingData(false);
    };

    const handleFilePick = async () => {
        Alert.alert(
            'Upload Receipt',
            'Choose a file source',
            [
                {
                    text: 'Camera',
                    onPress: pickImage
                },
                {
                    text: 'Document',
                    onPress: pickDocument
                },
                {
                    text: 'Cancel',
                    style: 'cancel'
                }
            ]
        );
    };

    const pickImage = async () => {
        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.7,
        });

        if (!result.canceled) {
            const asset = result.assets[0];
            setFormData(prev => ({
                ...prev,
                file: {
                    uri: asset.uri,
                    name: asset.fileName || 'receipt.jpg',
                    type: 'image/jpeg',
                    size: asset.fileSize
                }
            }));
        }
    };

    const pickDocument = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ['application/pdf', 'image/*', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
                copyToCacheDirectory: true,
            });

            if (result.assets && result.assets.length > 0) {
                const file = result.assets[0];

                // Validate size (5MB)
                if (file.size > 5 * 1024 * 1024) {
                    Alert.alert('Error', 'File size exceeds 5MB limit');
                    return;
                }

                setFormData(prev => ({
                    ...prev,
                    file: {
                        uri: file.uri,
                        name: file.name,
                        type: file.mimeType,
                        size: file.size
                    }
                }));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const uploadFile = async (file) => {
        if (!file) return null;

        try {
            const response = await fetch(file.uri);
            const blob = await response.blob();
            const storage = getStorage();
            const fileRef = ref(storage, `receipts/${user.uid}/${Date.now()}_${file.name}`);

            await uploadBytes(fileRef, blob);
            return await getDownloadURL(fileRef);
        } catch (error) {
            console.error("Upload error:", error);
            throw new Error("Failed to upload file");
        }
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.activityId) newErrors.activity = 'Activity is required';
        if (!formData.categoryId) newErrors.category = 'Category is required';
        if (!formData.amount) newErrors.amount = 'Amount is required';
        if (!formData.currencyId) newErrors.currency = 'Currency is required';
        if (!formData.date) newErrors.date = 'Date is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setLoading(true);

        try {
            let fileUrl = null;
            if (formData.file) {
                fileUrl = await uploadFile(formData.file);
            }

            const expenseData = {
                ...formData,
                amount: parseFloat(formData.amount),
                fileUrl,
                fileName: formData.file?.name,
                fileSize: formData.file?.size,
            };

            // Remove UI-only fields
            delete expenseData.activityName;
            delete expenseData.categoryName;
            delete expenseData.currencyCode;
            delete expenseData.projectName;
            delete expenseData.organizationName;
            delete expenseData.file;

            const result = await createExpense(expenseData, user.uid);

            if (result.success) {
                Alert.alert(
                    'Success',
                    'Expense saved as draft successfully!',
                    [{ text: 'OK', onPress: () => navigation.goBack() }]
                );
            } else {
                Alert.alert('Error', result.error || 'Failed to save expense');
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

    const renderModal = (visible, onClose, title, data, onSelect, displayKey = 'name') => (
        <Modal
            visible={visible}
            transparent={true}
            animationType="slide"
            onRequestClose={onClose}
        >
            <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
                onPress={onClose}
            >
                <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>{title}</Text>
                    <ScrollView style={styles.modalList}>
                        {data.length === 0 ? (
                            <Text style={styles.emptyText}>No items found</Text>
                        ) : (
                            data.map((item) => (
                                <TouchableOpacity
                                    key={item.id}
                                    style={styles.modalItem}
                                    onPress={() => onSelect(item)}
                                >
                                    <View>
                                        <Text style={styles.modalItemText}>{item[displayKey]}</Text>
                                        {item.code && <Text style={styles.modalItemSubText}>{item.code}</Text>}
                                    </View>
                                </TouchableOpacity>
                            ))
                        )}
                    </ScrollView>
                </View>
            </TouchableOpacity>
        </Modal>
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
                title="New Expense"
                showBack={true}
                onBackPress={() => navigation.goBack()}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.content}>
                    <View style={styles.formCard}>
                        {/* Activity Selection */}
                        {renderSelectButton(
                            "Activity *",
                            formData.activityName,
                            "Select Activity",
                            () => setShowActivityModal(true),
                            errors.activity
                        )}

                        {/* Category Selection */}
                        {renderSelectButton(
                            "Category *",
                            formData.categoryName,
                            "Select Category",
                            () => setShowCategoryModal(true),
                            errors.category
                        )}

                        {/* Amount and Currency */}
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

                        {/* Date */}
                        <DatePicker
                            label="Date *"
                            value={formData.date}
                            onChange={(date) => setFormData({ ...formData, date })}
                            error={errors.date}
                        />

                        {/* Project (Optional) */}
                        {renderSelectButton(
                            "Project",
                            formData.projectName,
                            "Select Project (Optional)",
                            () => setShowProjectModal(true)
                        )}

                        {/* Organization (Optional) */}
                        {renderSelectButton(
                            "Organization",
                            formData.organizationName,
                            "Select Organization (Optional)",
                            () => setShowOrgModal(true)
                        )}

                        {/* Remarks */}
                        <Input
                            label="Remarks"
                            placeholder="Additional details..."
                            value={formData.remarks}
                            onChangeText={(text) => setFormData({ ...formData, remarks: text })}
                            icon="chatbox-outline"
                            multiline
                            numberOfLines={3}
                            style={{ height: 80, textAlignVertical: 'top' }}
                        />

                        {/* File Upload */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Receipt / Document</Text>
                            <TouchableOpacity
                                style={styles.uploadButton}
                                onPress={handleFilePick}
                            >
                                <Ionicons name={formData.file ? "document-text" : "cloud-upload-outline"} size={24} color={COLORS.primary} />
                                <Text style={styles.uploadText}>
                                    {formData.file ? formData.file.name : "Upload Receipt (Max 5MB)"}
                                </Text>
                                {formData.file && (
                                    <TouchableOpacity
                                        onPress={() => setFormData({ ...formData, file: null })}
                                        style={{ padding: 4 }}
                                    >
                                        <Ionicons name="close-circle" size={20} color={COLORS.error} />
                                    </TouchableOpacity>
                                )}
                            </TouchableOpacity>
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
                                title="Save Draft"
                                onPress={handleSubmit}
                                loading={loading}
                                variant="primary"
                                style={{ flex: 1 }}
                            />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Modals */}
            {renderModal(
                showActivityModal,
                () => setShowActivityModal(false),
                "Select Activity",
                activities,
                (item) => {
                    setFormData({ ...formData, activityId: item.id, activityName: item.name });
                    setShowActivityModal(false);
                    if (errors.activity) setErrors({ ...errors, activity: '' });
                }
            )}

            {renderModal(
                showCategoryModal,
                () => setShowCategoryModal(false),
                "Select Category",
                categories,
                (item) => {
                    setFormData({ ...formData, categoryId: item.id, categoryName: item.name });
                    setShowCategoryModal(false);
                    if (errors.category) setErrors({ ...errors, category: '' });
                }
            )}

            {renderModal(
                showCurrencyModal,
                () => setShowCurrencyModal(false),
                "Select Currency",
                currencies,
                (item) => {
                    setFormData({ ...formData, currencyId: item.id, currencyCode: item.code });
                    setShowCurrencyModal(false);
                    if (errors.currency) setErrors({ ...errors, currency: '' });
                },
                'code'
            )}

            {renderModal(
                showProjectModal,
                () => setShowProjectModal(false),
                "Select Project",
                projects,
                (item) => {
                    setFormData({
                        ...formData,
                        projectId: item.id,
                        projectName: item.name,
                        organizationId: item.organizationId || formData.organizationId // Auto-fill org if available
                    });
                    // Also try to find org name if we have the ID
                    if (item.organizationId) {
                        const org = organizations.find(o => o.id === item.organizationId);
                        if (org) {
                            setFormData(prev => ({ ...prev, organizationName: org.name }));
                        }
                    }
                    setShowProjectModal(false);
                }
            )}

            {renderModal(
                showOrgModal,
                () => setShowOrgModal(false),
                "Select Organization",
                organizations,
                (item) => {
                    setFormData({ ...formData, organizationId: item.id, organizationName: item.name });
                    setShowOrgModal(false);
                }
            )}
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
    uploadButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: COLORS.primary,
        borderStyle: 'dashed',
        borderRadius: SIZES.radiusSM,
        padding: SPACING.lg,
        backgroundColor: COLORS.primary + '10',
        gap: SPACING.sm,
    },
    uploadText: {
        fontSize: FONTS.body,
        color: COLORS.primary,
        fontWeight: FONTS.weightMedium,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Modal Styles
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
    emptyText: {
        textAlign: 'center',
        color: COLORS.textSecondary,
        padding: SPACING.lg,
    },
});

export default ExpenseEntryForm;
