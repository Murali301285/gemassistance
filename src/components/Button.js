import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../constants/theme';

const Button = ({
    title,
    onPress,
    variant = 'primary',
    size = 'medium',
    icon,
    iconPosition = 'left',
    disabled = false,
    loading = false,
    style,
}) => {
    const getButtonStyle = () => {
        const baseStyle = [styles.button, styles[size]];

        if (variant === 'primary') baseStyle.push(styles.primary);
        if (variant === 'secondary') baseStyle.push(styles.secondary);
        if (variant === 'outline') baseStyle.push(styles.outline);
        if (variant === 'ghost') baseStyle.push(styles.ghost);
        if (variant === 'danger') baseStyle.push(styles.danger);
        if (disabled) baseStyle.push(styles.disabled);

        return [...baseStyle, style];
    };

    const getTextStyle = () => {
        const baseStyle = [styles.text, styles[`${size}Text`]];

        if (variant === 'primary') baseStyle.push(styles.primaryText);
        if (variant === 'secondary') baseStyle.push(styles.secondaryText);
        if (variant === 'outline') baseStyle.push(styles.outlineText);
        if (variant === 'ghost') baseStyle.push(styles.ghostText);
        if (variant === 'danger') baseStyle.push(styles.dangerText);
        if (disabled) baseStyle.push(styles.disabledText);

        return baseStyle;
    };

    const iconColor = variant === 'outline' || variant === 'ghost'
        ? COLORS.primary
        : COLORS.white;

    return (
        <TouchableOpacity
            style={getButtonStyle()}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.8}
        >
            {loading ? (
                <ActivityIndicator
                    size="small"
                    color={variant === 'outline' ? COLORS.primary : COLORS.white}
                />
            ) : (
                <>
                    {icon && iconPosition === 'left' && (
                        <Ionicons
                            name={icon}
                            size={size === 'small' ? 16 : 20}
                            color={iconColor}
                            style={styles.iconLeft}
                        />
                    )}
                    <Text style={getTextStyle()}>{title}</Text>
                    {icon && iconPosition === 'right' && (
                        <Ionicons
                            name={icon}
                            size={size === 'small' ? 16 : 20}
                            color={iconColor}
                            style={styles.iconRight}
                        />
                    )}
                </>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: SIZES.radiusSM,
        paddingHorizontal: SPACING.lg,
    },

    // Sizes
    small: {
        height: SIZES.buttonSM,
        paddingHorizontal: SPACING.md,
    },
    medium: {
        height: SIZES.buttonMD,
    },
    large: {
        height: SIZES.buttonLG,
        paddingHorizontal: SPACING.xl,
    },

    // Variants
    primary: {
        backgroundColor: COLORS.primary,
        ...SHADOWS.orange,
    },
    secondary: {
        backgroundColor: COLORS.gray700,
    },
    outline: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: COLORS.primary,
    },
    ghost: {
        backgroundColor: 'transparent',
    },
    danger: {
        backgroundColor: COLORS.error,
    },
    disabled: {
        backgroundColor: COLORS.gray300,
        opacity: 0.6,
    },

    // Text styles
    text: {
        fontWeight: FONTS.weightSemiBold,
    },
    smallText: {
        fontSize: FONTS.bodySmall,
    },
    mediumText: {
        fontSize: FONTS.body,
    },
    largeText: {
        fontSize: FONTS.h6,
    },
    primaryText: {
        color: COLORS.white,
    },
    secondaryText: {
        color: COLORS.white,
    },
    outlineText: {
        color: COLORS.primary,
    },
    ghostText: {
        color: COLORS.primary,
    },
    dangerText: {
        color: COLORS.white,
    },
    disabledText: {
        color: COLORS.gray500,
    },

    // Icon styles
    iconLeft: {
        marginRight: SPACING.sm,
    },
    iconRight: {
        marginLeft: SPACING.sm,
    },
});

export default Button;
