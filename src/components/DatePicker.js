import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, SIZES } from '../constants/theme';

const DatePicker = ({
    label,
    value,
    onChange,
    error,
    icon = 'calendar-outline',
    minimumDate,
    maximumDate,
    disabled = false,
    placeholder = 'Select Date'
}) => {
    const [show, setShow] = useState(false);
    const [date, setDate] = useState(value ? new Date(value) : new Date());

    const handleChange = (event, selectedDate) => {
        if (Platform.OS === 'android') {
            setShow(false);
        }

        if (selectedDate) {
            setDate(selectedDate);
            // Format date as YYYY-MM-DD
            const formattedDate = selectedDate.toISOString().split('T')[0];
            onChange(formattedDate);
        }
    };

    const formatDisplayDate = (dateString) => {
        if (!dateString) return placeholder;

        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const handlePress = () => {
        if (!disabled) {
            setShow(true);
        }
    };

    const handleDismiss = () => {
        setShow(false);
    };

    return (
        <View style={styles.container}>
            {label && <Text style={styles.label}>{label}</Text>}

            <TouchableOpacity
                style={[
                    styles.inputContainer,
                    error && styles.inputError,
                    disabled && styles.inputDisabled
                ]}
                onPress={handlePress}
                disabled={disabled}
                activeOpacity={0.7}
            >
                <Ionicons
                    name={icon}
                    size={20}
                    color={disabled ? COLORS.textLight : COLORS.primary}
                    style={styles.icon}
                />
                <Text style={[
                    styles.inputText,
                    !value && styles.placeholder,
                    disabled && styles.disabledText
                ]}>
                    {formatDisplayDate(value)}
                </Text>
                <Ionicons
                    name="chevron-down"
                    size={20}
                    color={COLORS.textLight}
                />
            </TouchableOpacity>

            {error && <Text style={styles.errorText}>{error}</Text>}

            {show && (
                <>
                    {Platform.OS === 'ios' && (
                        <View style={styles.iosPickerContainer}>
                            <View style={styles.iosPickerHeader}>
                                <TouchableOpacity onPress={handleDismiss}>
                                    <Text style={styles.iosPickerButton}>Done</Text>
                                </TouchableOpacity>
                            </View>
                            <DateTimePicker
                                value={date}
                                mode="date"
                                display="spinner"
                                onChange={handleChange}
                                minimumDate={minimumDate}
                                maximumDate={maximumDate}
                                textColor={COLORS.textPrimary}
                            />
                        </View>
                    )}

                    {Platform.OS === 'android' && (
                        <DateTimePicker
                            value={date}
                            mode="date"
                            display="default"
                            onChange={handleChange}
                            minimumDate={minimumDate}
                            maximumDate={maximumDate}
                        />
                    )}

                    {Platform.OS === 'web' && (
                        <input
                            type="date"
                            value={value || ''}
                            onChange={(e) => onChange(e.target.value)}
                            style={{
                                position: 'absolute',
                                opacity: 0,
                                width: 0,
                                height: 0
                            }}
                            autoFocus
                            onBlur={() => setShow(false)}
                        />
                    )}
                </>
            )}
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
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: SIZES.radiusSM,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.md,
        backgroundColor: COLORS.white,
    },
    inputError: {
        borderColor: COLORS.error,
    },
    inputDisabled: {
        backgroundColor: COLORS.background,
        opacity: 0.6,
    },
    icon: {
        marginRight: SPACING.sm,
    },
    inputText: {
        flex: 1,
        fontSize: FONTS.body,
        color: COLORS.textPrimary,
    },
    placeholder: {
        color: COLORS.textLight,
    },
    disabledText: {
        color: COLORS.textLight,
    },
    errorText: {
        fontSize: FONTS.caption,
        color: COLORS.error,
        marginTop: SPACING.xs,
        marginLeft: SPACING.xs,
    },
    iosPickerContainer: {
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
    },
    iosPickerHeader: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        padding: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    iosPickerButton: {
        fontSize: FONTS.body,
        color: COLORS.primary,
        fontWeight: FONTS.weightSemiBold,
    },
});

export default DatePicker;
