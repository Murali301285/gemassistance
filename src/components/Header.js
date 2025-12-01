import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../constants/theme';

const Header = ({
    title,
    showBack = false,
    showMenu = false,
    onBackPress,
    onMenuPress,
    rightIcon,
    onRightPress,
}) => {
    return (
        <View style={styles.container}>
            {/* Background Gradient Effect */}
            <View style={styles.gradientOverlay} />

            <View style={styles.content}>
                {/* Left Action */}
                <View style={styles.leftSection}>
                    {showBack ? (
                        <TouchableOpacity
                            onPress={onBackPress}
                            style={styles.iconButton}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
                        </TouchableOpacity>
                    ) : showMenu ? (
                        <TouchableOpacity
                            onPress={onMenuPress}
                            style={styles.iconButton}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="menu" size={24} color={COLORS.white} />
                        </TouchableOpacity>
                    ) : (
                        <View style={styles.logoContainer}>
                            {/* Gem Assistant Logo - Will use white version */}
                            <View style={styles.logoCircle}>
                                <Ionicons name="chatbubbles" size={20} color={COLORS.white} />
                            </View>
                        </View>
                    )}
                </View>

                {/* Title */}
                <View style={styles.centerSection}>
                    <Text style={styles.title} numberOfLines={1}>
                        {title}
                    </Text>
                </View>

                {/* Right Action */}
                <View style={styles.rightSection}>
                    {rightIcon && (
                        <TouchableOpacity
                            onPress={onRightPress}
                            style={styles.iconButton}
                            activeOpacity={0.7}
                        >
                            <Ionicons name={rightIcon} size={24} color={COLORS.white} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        height: 60,
        backgroundColor: COLORS.primary,
        ...SHADOWS.medium,
        zIndex: 100,
    },
    gradientOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.05)',
    },
    content: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.md,
        paddingTop: SPACING.sm,
    },
    leftSection: {
        width: 50,
        alignItems: 'flex-start',
    },
    centerSection: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    rightSection: {
        width: 50,
        alignItems: 'flex-end',
    },
    iconButton: {
        width: 40,
        height: 40,
        borderRadius: SIZES.radiusFull,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoCircle: {
        width: 36,
        height: 36,
        borderRadius: SIZES.radiusFull,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: FONTS.h5,
        fontWeight: FONTS.weightBold,
        color: COLORS.white,
        textAlign: 'center',
    },
});

export default Header;
