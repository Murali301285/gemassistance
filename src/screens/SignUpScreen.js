import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Input from '../components/Input';
import Button from '../components/Button';
import { COLORS, FONTS, SPACING, SIZES } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

const SignUpScreen = ({ navigation }) => {
    const { signup } = useAuth();
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const validate = () => {
        const newErrors = {};
        if (!formData.firstName.trim()) newErrors.firstName = 'First Name is required';
        if (!formData.lastName.trim()) newErrors.lastName = 'Last Name is required';
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Invalid email format';
        }
        if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSignUp = async () => {
        if (!validate()) return;

        setLoading(true);

        try {
            // 1. Create user in Firebase Auth
            const userCredential = await signup(formData.email, formData.password);
            const user = userCredential.user;

            // 2. Create user document in Firestore
            await setDoc(doc(db, 'users', user.uid), {
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                phone: formData.phone,
                role: 'user', // Default role
                isApproved: false, // Requires admin approval
                isDisabled: false,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });

            setLoading(false);

            Alert.alert(
                'Registration Successful',
                'Your account has been created and is pending admin approval. You will be notified once approved.',
                [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
            );

        } catch (error) {
            setLoading(false);
            console.error(error);
            let errorMessage = 'Failed to create account';
            if (error.code === 'auth/email-already-in-use') {
                errorMessage = 'Email is already in use';
            }
            Alert.alert('Registration Error', errorMessage);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
                    </TouchableOpacity>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Sign up to get started</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.row}>
                        <View style={{ flex: 1, marginRight: SPACING.sm }}>
                            <Input
                                label="First Name"
                                placeholder="John"
                                value={formData.firstName}
                                onChangeText={(text) => setFormData({ ...formData, firstName: text })}
                                error={errors.firstName}
                                icon="person-outline"
                            />
                        </View>
                        <View style={{ flex: 1, marginLeft: SPACING.sm }}>
                            <Input
                                label="Last Name"
                                placeholder="Doe"
                                value={formData.lastName}
                                onChangeText={(text) => setFormData({ ...formData, lastName: text })}
                                error={errors.lastName}
                                icon="person-outline"
                            />
                        </View>
                    </View>

                    <Input
                        label="Email"
                        placeholder="john.doe@example.com"
                        value={formData.email}
                        onChangeText={(text) => setFormData({ ...formData, email: text })}
                        error={errors.email}
                        icon="mail-outline"
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <Input
                        label="Phone"
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChangeText={(text) => setFormData({ ...formData, phone: text })}
                        error={errors.phone}
                        icon="call-outline"
                        keyboardType="phone-pad"
                    />

                    <Input
                        label="Password"
                        placeholder="••••••"
                        value={formData.password}
                        onChangeText={(text) => setFormData({ ...formData, password: text })}
                        error={errors.password}
                        icon="lock-closed-outline"
                        secureTextEntry={!showPassword}
                        rightIcon={showPassword ? "eye-off-outline" : "eye-outline"}
                        onRightIconPress={() => setShowPassword(!showPassword)}
                    />

                    <Input
                        label="Confirm Password"
                        placeholder="••••••"
                        value={formData.confirmPassword}
                        onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
                        error={errors.confirmPassword}
                        icon="lock-closed-outline"
                        secureTextEntry={!showPassword}
                    />

                    <Button
                        title="Sign Up"
                        onPress={handleSignUp}
                        loading={loading}
                        variant="primary"
                        style={styles.button}
                    />

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Already have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                            <Text style={styles.link}>Login</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        flexGrow: 1,
        padding: SPACING.xl,
    },
    header: {
        marginBottom: SPACING.xl,
        marginTop: SPACING.xl,
    },
    backButton: {
        marginBottom: SPACING.md,
    },
    title: {
        fontSize: FONTS.h2,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
        marginBottom: SPACING.xs,
    },
    subtitle: {
        fontSize: FONTS.body,
        color: COLORS.textSecondary,
    },
    form: {
        flex: 1,
    },
    row: {
        flexDirection: 'row',
    },
    button: {
        marginTop: SPACING.md,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: SPACING.xl,
    },
    footerText: {
        color: COLORS.textSecondary,
        fontSize: FONTS.body,
    },
    link: {
        color: COLORS.primary,
        fontSize: FONTS.body,
        fontWeight: FONTS.weightBold,
    },
});

export default SignUpScreen;
