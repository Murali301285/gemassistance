import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, SIZES, SHADOWS } from '../constants/theme';

const Card = ({
    children,
    style,
    onPress,
    variant = 'default',
    noPadding = false,
}) => {
    const cardStyles = [
        styles.card,
        variant === 'elevated' && styles.elevated,
        variant === 'outlined' && styles.outlined,
        noPadding && styles.noPadding,
        style,
    ];

    if (onPress) {
        return (
            <TouchableOpacity
                style={cardStyles}
                onPress={onPress}
                activeOpacity={0.8}
            >
                {children}
            </TouchableOpacity>
        );
    }

    return <View style={cardStyles}>{children}</View>;
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.backgroundCard,
        borderRadius: SIZES.radiusMD,
        padding: SIZES.cardPadding,
        marginVertical: SPACING.sm,
        ...SHADOWS.small,
    },
    elevated: {
        ...SHADOWS.medium,
    },
    outlined: {
        borderWidth: 1,
        borderColor: COLORS.border,
        ...SHADOWS.small,
    },
    noPadding: {
        padding: 0,
    },
});

export default Card;
