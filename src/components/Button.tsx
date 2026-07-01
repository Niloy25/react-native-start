import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import useTheme from '../hooks/useTheme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  textStyle,
  icon,
}) => {
  const theme = useTheme();

  const getButtonStyles = (): ViewStyle => {
    const base: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.borderRadius.md,
      opacity: disabled || loading ? 0.6 : 1,
    };

    // Padding configurations
    let padding: ViewStyle = {};
    if (size === 'sm') {
      padding = { paddingVertical: theme.spacing.xs + 2, paddingHorizontal: theme.spacing.md };
    } else if (size === 'md') {
      padding = { paddingVertical: theme.spacing.sm + 2, paddingHorizontal: theme.spacing.lg };
    } else {
      padding = { paddingVertical: theme.spacing.md, paddingHorizontal: theme.spacing.xl };
    }

    // Color configurations
    let colors: ViewStyle = {};
    if (variant === 'primary') {
      colors = {
        backgroundColor: theme.colors.primary,
      };
    } else if (variant === 'secondary') {
      colors = {
        backgroundColor: theme.colors.secondary,
      };
    } else if (variant === 'outline') {
      colors = {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: theme.colors.primary,
      };
    } else if (variant === 'text') {
      colors = {
        backgroundColor: 'transparent',
      };
    }

    return { ...base, ...padding, ...colors };
  };

  const getTextStyle = (): TextStyle => {
    const base: TextStyle = {
      fontSize: size === 'sm' ? theme.typography.sizes.sm : theme.typography.sizes.md,
      fontWeight: '600',
    };

    let color: TextStyle = {};
    if (variant === 'primary' || variant === 'secondary') {
      color = { color: '#FFFFFF' };
    } else if (variant === 'outline' || variant === 'text') {
      color = { color: theme.colors.primary };
    }

    return { ...base, ...color };
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[getButtonStyles(), style]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'text' ? theme.colors.primary : '#FFFFFF'}
        />
      ) : (
        <>
          {icon && <React.Fragment>{icon}</React.Fragment>}
          <Text style={[getTextStyle(), textStyle, icon ? { marginLeft: theme.spacing.xs } : {}]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

export default Button;
