import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    Modal,
    TouchableOpacity
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getAuth, sendPasswordResetEmail } from 'firebase/auth';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/Button';
import Input from '../components/Input';
import LoadingOverlay from '../components/LoadingOverlay';
import { COLORS, FONTS, SPACING, SIZES } from '../constants/theme';

const LoginScreen = ({ navigation }) => {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [showForgotModal, setShowForgotModal] = useState(false);
    const [resetLoading, setResetLoading] = useState(false);
    const [loginLoading, setLoginLoading] = useState(false);

    const validate = () => {
        const newErrors = {};

        if (!email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Email is invalid';
        }

        if (!password) {
            newErrors.password = 'Password is required';
        } else if (password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleLogin = async () => {
        if (!validate()) return;

        setLoginLoading(true);

        try {
            const result = await login(email, password);

            if (!result.success) {
                // Determine error type and show appropriate message
                let errorTitle = 'Login Failed';
                let errorMessage = result.error;

                if (result.error && result.error.toLowerCase().includes('network')) {
                    errorTitle = 'Connection Error';
                    errorMessage = 'Unable to connect to server. Please check your internet connection and try again.';
                } else if (result.error && (result.error.toLowerCase().includes('password') || result.error.toLowerCase().includes('email'))) {
                    errorTitle = 'Invalid Credentials';
                    errorMessage = 'The email or password you entered is incorrect. Please try again.';
                } else if (result.error && result.error.includes('pending approval')) {
                    errorTitle = 'Account Pending';
                    errorMessage = result.error;
                } else if (result.error && result.error.includes('disabled')) {
                    errorTitle = 'Account Disabled';
                    errorMessage = result.error;
                }

                Alert.alert(errorTitle, errorMessage);
            }
        } catch (error) {
            console.error('Login error:', error);
            Alert.alert(
                'Unexpected Error',
                'An unexpected error occurred. Please try again later.'
            );
        } finally {
            setLoginLoading(false);
        }
    };

    const handleForgotPassword = () => {
        if (!email) {
            Alert.alert('Email Required', 'Please enter your email address first');
            return;
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            Alert.alert('Invalid Email', 'Please enter a valid email address');
            return;
        }
        setShowForgotModal(true);
    };

    const handleResetPassword = async () => {
        setResetLoading(true);
        try {
            const auth = getAuth();
            await sendPasswordResetEmail(auth, email);
            setShowForgotModal(false);
            setResetLoading(false);
            Alert.alert(
                'Reset Link Sent',
                'Reset link sent to your registered email address. Please check your inbox.',
                [{ text: 'OK' }]
            );
        } catch (error) {
            setResetLoading(false);
            let errorMessage = 'Failed to send reset email';
            if (error.code === 'auth/user-not-found') {
                errorMessage = 'No account found with this email address';
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = 'Invalid email address';
            }
            Alert.alert('Error', errorMessage);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* Logo Section */}
                <View style={styles.logoSection}>
                    <View style={styles.logoCircle}>
                        <Ionicons name="chatbubbles" size={48} color={COLORS.primary} />
                    </View>
                    <Text style={styles.appName}>Gem Assistant</Text>
                    <Text style={styles.tagline}>Your Business Operations Partner</Text>
                </View>

                {/* Login Form */}
                <View style={styles.formSection}>
                    <Text style={styles.welcomeText}>Welcome Back</Text>
                    <Text style={styles.subtitle}>Sign in to continue</Text>

                    <View style={styles.form}>
                        <Input
                            label="Email Address"
                            value={email}
                            onChangeText={(text) => {
                                setEmail(text);
                                if (errors.email) setErrors({ ...errors, email: '' });
                            }}
                            placeholder="Enter your email"
                            icon="mail-outline"
                            keyboardType="email-address"
                            error={errors.email}
                        />

                        <Input
                            label="Password"
                            value={password}
                            onChangeText={(text) => {
                                setPassword(text);
                                if (errors.password) setErrors({ ...errors, password: '' });
                            }}
                            placeholder="Enter your password"
                            icon="lock-closed-outline"
                            rightIcon={showPassword ? "eye-off-outline" : "eye-outline"}
                            onRightIconPress={() => setShowPassword(!showPassword)}
                            secureTextEntry={!showPassword}
                            error={errors.password}
                        />

                        <TouchableOpacity
                            onPress={handleForgotPassword}
                            style={styles.forgotPasswordButton}
                        >
                            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                        </TouchableOpacity>

                        <Button
                            title="Sign In"
                            onPress={handleLogin}
                            variant="primary"
                            size="large"
                            style={styles.loginButton}
                        />

                        <View style={styles.signupContainer}>
                            <Text style={styles.signupText}>Don't have an account? </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
                                <Text style={styles.signupLink}>Sign Up</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Copyright Footer */}
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Silotech © 2025</Text>
                    </View>
                </View>
            </ScrollView>

            {/* Forgot Password Modal */}
            <Modal
                visible={showForgotModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowForgotModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Ionicons name="lock-closed" size={48} color={COLORS.primary} />
                        </View>
                        <Text style={styles.modalTitle}>Reset Password</Text>
                        <Text style={styles.modalMessage}>
                            Are you sure you want to reset your password?
                        </Text>
                        <Text style={styles.modalEmail}>{email}</Text>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalButtonCancel]}
                                onPress={() => setShowForgotModal(false)}
                                disabled={resetLoading}
                            >
                                <Text style={styles.modalButtonTextCancel}>No</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalButtonConfirm]}
                                onPress={handleResetPassword}
                                disabled={resetLoading}
                            >
                                {resetLoading ? (
                                    <Text style={styles.modalButtonTextConfirm}>Sending...</Text>
                                ) : (
                                    <Text style={styles.modalButtonTextConfirm}>Yes</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <LoadingOverlay visible={loginLoading} message="Signing in..." />
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        flexGrow: 1,
        padding: SPACING.lg,
    },
    logoSection: {
        alignItems: 'center',
        marginTop: SPACING.xxl,
        marginBottom: SPACING.xl,
    },
    logoCircle: {
        width: 100,
        height: 100,
        borderRadius: SIZES.radiusFull,
        backgroundColor: COLORS.orangeOverlay,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.md,
    },
    appName: {
        fontSize: FONTS.h2,
        fontWeight: FONTS.weightBold,
        color: COLORS.primary,
        marginBottom: SPACING.xs,
    },
    tagline: {
        fontSize: FONTS.body,
        color: COLORS.textSecondary,
    },
    formSection: {
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusLG,
        padding: SPACING.xl,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    welcomeText: {
        fontSize: FONTS.h3,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
        marginBottom: SPACING.xs,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: FONTS.body,
        color: COLORS.textSecondary,
        marginBottom: SPACING.xl,
        textAlign: 'center',
    },
    form: {
        gap: SPACING.md,
    },
    forgotPasswordButton: {
        alignSelf: 'flex-end',
        marginBottom: SPACING.sm,
    },
    forgotPasswordText: {
        fontSize: FONTS.bodySmall,
        color: COLORS.primary,
        fontWeight: FONTS.weightMedium,
    },
    loginButton: {
        marginTop: SPACING.sm,
    },
    signupContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: SPACING.lg,
    },
    signupText: {
        fontSize: FONTS.body,
        color: COLORS.textSecondary,
    },
    signupLink: {
        fontSize: FONTS.body,
        color: COLORS.primary,
        fontWeight: FONTS.weightBold,
    },
    footer: {
        padding: SPACING.lg,
        alignItems: 'center',
        marginTop: SPACING.xl,
    },
    footerText: {
        fontSize: FONTS.caption,
        color: COLORS.textLight,
    },
    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: SPACING.lg,
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusLG,
        padding: SPACING.xl,
        width: '100%',
        maxWidth: 400,
        alignItems: 'center',
    },
    modalHeader: {
        width: 80,
        height: 80,
        borderRadius: SIZES.radiusFull,
        backgroundColor: COLORS.orangeOverlay,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.md,
    },
    modalTitle: {
        fontSize: FONTS.h4,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
        marginBottom: SPACING.sm,
    },
    modalMessage: {
        fontSize: FONTS.body,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginBottom: SPACING.sm,
    },
    modalEmail: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightSemiBold,
        color: COLORS.primary,
        marginBottom: SPACING.lg,
    },
    modalButtons: {
        flexDirection: 'row',
        gap: SPACING.md,
        width: '100%',
    },
    modalButton: {
        flex: 1,
        paddingVertical: SPACING.md,
        borderRadius: SIZES.radiusSM,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalButtonCancel: {
        backgroundColor: COLORS.gray200,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    modalButtonConfirm: {
        backgroundColor: COLORS.primary,
    },
    modalButtonTextCancel: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightSemiBold,
        color: COLORS.textSecondary,
    },
    modalButtonTextConfirm: {
        fontSize: FONTS.body,
        fontWeight: FONTS.weightSemiBold,
        color: COLORS.white,
    },
});

export default LoginScreen;
