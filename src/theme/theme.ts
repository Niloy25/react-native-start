export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const typography = {
  fonts: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
  },
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  lineHeights: {
    xs: 16,
    sm: 20,
    md: 24,
    lg: 28,
    xl: 32,
    xxl: 38,
    xxxl: 44,
  },
};

export const colors = {
  light: {
    primary: '#4F46E5', // Indigo 600
    primaryLight: '#EEF2FF', // Indigo 50
    secondary: '#10B981', // Emerald 500
    background: '#F9FAFB', // Gray 50
    surface: '#FFFFFF',
    text: '#111827', // Gray 900
    textMuted: '#6B7280', // Gray 500
    textLight: '#9CA3AF', // Gray 400
    border: '#E5E7EB', // Gray 200
    error: '#EF4444', // Red 500
    success: '#10B981',
    warning: '#F59E0B', // Amber 500
    card: '#FFFFFF',
    shadow: '#000000',
    tint: '#4F46E5',
    tabIconDefault: '#9CA3AF',
    tabIconSelected: '#4F46E5',
  },
  dark: {
    primary: '#6366F1', // Indigo 500
    primaryLight: '#1E1B4B', // Indigo 950
    secondary: '#34D399', // Emerald 400
    background: '#0F172A', // Slate 900
    surface: '#1E293B', // Slate 800
    text: '#F8FAFC', // Slate 50
    textMuted: '#94A3B8', // Slate 400
    textLight: '#64748B', // Slate 500
    border: '#334155', // Slate 700
    error: '#F87171', // Red 400
    success: '#34D399',
    warning: '#FBBF24', // Amber 400
    card: '#1E293B',
    shadow: '#000000',
    tint: '#F8FAFC',
    tabIconDefault: '#64748B',
    tabIconSelected: '#F8FAFC',
  },
};

export const shadows = {
  sm: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
};

export type ThemeColors = typeof colors.light;
export type Theme = {
  colors: ThemeColors;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  typography: typeof typography;
  shadows: typeof shadows;
  isDark: boolean;
};

export const getTheme = (isDark: boolean): Theme => ({
  colors: isDark ? colors.dark : colors.light,
  spacing,
  borderRadius,
  typography,
  shadows,
  isDark,
});
