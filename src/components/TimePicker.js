import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, SIZES } from '../constants/theme';

const TimePicker = ({
    label,
    value,
    onChange,
    error,
    icon = 'time-outline',
    disabled = false,
    placeholder = 'Select Time'
}) => {
    const [show, setShow] = useState(false);
    const [time, setTime] = useState(() => {
        if (value) {
            const [hours, minutes] = value.split(':');
            const date = new Date();
            date.setHours(parseInt(hours), parseInt(minutes));
            return date;
        }
        return new Date();
    });

    const handleChange = (event, selectedTime) => {
        if (Platform.OS === 'android') {
            setShow(false);
        }

        if (selectedTime) {
            setTime(selectedTime);
            // Format time as HH:MM
            const hours = selectedTime.getHours().toString().padStart(2, '0');
            const minutes = selectedTime.getMinutes().toString().padStart(2, '0');
            const formattedTime = `${hours}:${minutes}`;
            onChange(formattedTime);
        }
    };

    const formatDisplayTime = (timeString) => {
        if (!timeString) return placeholder;

        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;

        return `${displayHour}:${minutes} ${ampm}`;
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
                    {formatDisplayTime(value)}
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
                                value={time}
                                mode="time"
                                display="spinner"
                                onChange={handleChange}
                                textColor={COLORS.textPrimary}
                            />
                        </View>
                    )}

                    {Platform.OS === 'android' && (
                        <DateTimePicker
                            value={time}
                            mode="time"
                            display="default"
                            onChange={handleChange}
                            is24Hour={false}
                        />
                    )}

                    {Platform.OS === 'web' && (
                        <input
                            type="time"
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

export default TimePicker;
