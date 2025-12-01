// Gem Assistant - Design System
// Orange Theme with Premium Aesthetics

export const COLORS = {
    // Primary Orange Palette
    primary: '#FF6B00',
    primaryLight: '#FF8533',
    primaryDark: '#CC5500',
    primaryGradientStart: '#FF6B00',
    primaryGradientEnd: '#FF8F3D',

    // Accent Colors
    accent: '#FFB366',
    accentLight: '#FFD699',

    // Neutral Colors
    white: '#FFFFFF',
    black: '#1A1A1A',
    gray100: '#F5F5F5',
    gray200: '#EEEEEE',
    gray300: '#E0E0E0',
    gray400: '#BDBDBD',
    gray500: '#9E9E9E',
    gray600: '#757575',
    gray700: '#616161',
    gray800: '#424242',
    gray900: '#212121',

    // Semantic Colors
    success: '#4CAF50',
    successLight: '#81C784',
    warning: '#FFC107',
    warningLight: '#FFD54F',
    error: '#F44336',
    errorLight: '#E57373',
    info: '#2196F3',
    infoLight: '#64B5F6',

    // Background Colors
    background: '#FAFAFA',
    backgroundCard: '#FFFFFF',
    backgroundInput: '#F8F8F8',

    // Text Colors
    textPrimary: '#1A1A1A',
    textSecondary: '#616161',
    textLight: '#9E9E9E',
    textWhite: '#FFFFFF',

    // Border Colors
    border: '#E0E0E0',
    borderLight: '#F0F0F0',
    borderDark: '#BDBDBD',

    // Shadow Colors
    shadowLight: 'rgba(0, 0, 0, 0.05)',
    shadowMedium: 'rgba(0, 0, 0, 0.1)',
    shadowDark: 'rgba(0, 0, 0, 0.2)',

    // Orange Overlay
    orangeOverlay: 'rgba(255, 107, 0, 0.1)',
    orangeOverlayMedium: 'rgba(255, 107, 0, 0.2)',
};

export const FONTS = {
    // Font Families
    regular: 'System',
    medium: 'System',
    bold: 'System',

    // Font Sizes
    h1: 32,
    h2: 28,
    h3: 24,
    h4: 20,
    h5: 18,
    h6: 16,
    body: 16,
    bodySmall: 14,
    caption: 12,
    tiny: 10,

    // Font Weights
    weightRegular: '400',
    weightMedium: '500',
    weightSemiBold: '600',
    weightBold: '700',
};

export const SPACING = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

export const SIZES = {
    // Icon Sizes
    iconXS: 16,
    iconSM: 20,
    iconMD: 24,
    iconLG: 32,
    iconXL: 40,

    // Button Heights
    buttonSM: 36,
    buttonMD: 44,
    buttonLG: 52,

    // Input Heights
    inputSM: 36,
    inputMD: 44,
    inputLG: 52,

    // Border Radius
    radiusXS: 4,
    radiusSM: 8,
    radiusMD: 12,
    radiusLG: 16,
    radiusXL: 24,
    radiusFull: 999,

    // Card Sizes
    cardPadding: 16,
    cardMargin: 12,
};

export const SHADOWS = {
    small: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    medium: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    large: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 5,
    },
    orange: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
};

export const ANIMATIONS = {
    fast: 150,
    normal: 300,
    slow: 500,
};

export default {
    COLORS,
    FONTS,
    SPACING,
    SIZES,
    SHADOWS,
    ANIMATIONS,
};
