import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, SIZES } from '../constants/theme';

const Input = ({
    label,
    value,
    onChangeText,
    placeholder,
    error,
    icon,
    rightIcon,
    onRightIconPress,
    secureTextEntry = false,
    multiline = false,
    numberOfLines = 1,
    keyboardType = 'default',
    editable = true,
    style,
    inputStyle,
}) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View style={[styles.container, style]}>
            {label && <Text style={styles.label}>{label}</Text>}

            <View style={[
                styles.inputContainer,
                isFocused && styles.inputContainerFocused,
                error && styles.inputContainerError,
                !editable && styles.inputContainerDisabled,
            ]}>
                {icon && (
                    <Ionicons
                        name={icon}
                        size={20}
                        color={isFocused ? COLORS.primary : COLORS.gray500}
                        style={styles.leftIcon}
                    />
                )}

                <TextInput
                    style={[
                        styles.input,
                        multiline && styles.inputMultiline,
                        inputStyle,
                    ]}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={COLORS.gray400}
                    secureTextEntry={secureTextEntry}
                    multiline={multiline}
                    numberOfLines={numberOfLines}
                    keyboardType={keyboardType}
                    editable={editable}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                />

                {rightIcon && (
                    <TouchableOpacity onPress={onRightIconPress} activeOpacity={0.7}>
                        <Ionicons
                            name={rightIcon}
                            size={20}
                            color={COLORS.gray500}
                            style={styles.rightIcon}
                        />
                    </TouchableOpacity>
                )}
            </View>

            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: SPACING.md,
    },
    label: {
        fontSize: FONTS.bodySmall,
        fontWeight: FONTS.weightMedium,
        color: COLORS.textPrimary,
        marginBottom: SPACING.xs,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.backgroundInput,
        borderRadius: SIZES.radiusSM,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.md,
        minHeight: SIZES.inputMD,
    },
    inputContainerFocused: {
        borderColor: COLORS.primary,
        borderWidth: 1.5,
        backgroundColor: COLORS.white,
    },
    inputContainerError: {
        borderColor: COLORS.error,
    },
    inputContainerDisabled: {
        backgroundColor: COLORS.gray200,
        opacity: 0.7,
    },
    input: {
        flex: 1,
        fontSize: FONTS.body,
        color: COLORS.textPrimary,
        paddingVertical: SPACING.sm,
    },
    inputMultiline: {
        minHeight: 80,
        textAlignVertical: 'top',
        paddingTop: SPACING.sm,
    },
    leftIcon: {
        marginRight: SPACING.sm,
    },
    rightIcon: {
        marginLeft: SPACING.sm,
    },
    errorText: {
        fontSize: FONTS.caption,
        color: COLORS.error,
        marginTop: SPACING.xs,
        marginLeft: SPACING.xs,
    },
});

export default Input;
