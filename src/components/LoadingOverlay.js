import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Modal } from 'react-native';
import { COLORS, FONTS, SPACING, SIZES } from '../constants/theme';

const LoadingOverlay = ({ visible, message = 'Loading...' }) => {
    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            statusBarTranslucent
        >
            <View style={styles.container}>
                <View style={styles.content}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    {message && <Text style={styles.message}>{message}</Text>}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
    },
    content: {
        backgroundColor: COLORS.white,
        padding: SPACING.xl,
        borderRadius: SIZES.radiusMD,
        alignItems: 'center',
        minWidth: 150,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    message: {
        marginTop: SPACING.md,
        fontSize: FONTS.body,
        color: COLORS.textPrimary,
        fontWeight: FONTS.weightMedium,
        textAlign: 'center',
    },
});

export default LoadingOverlay;
