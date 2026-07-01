import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useTheme from '../hooks/useTheme';

interface CardProps {
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  rating: number;
  onPress: () => void;
  isFavorite: boolean;
  onFavoritePress: () => void;
}

export const Card: React.FC<CardProps> = ({
  title,
  description,
  price,
  imageUrl,
  rating,
  onPress,
  isFavorite,
  onFavoritePress,
}) => {
  const theme = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          borderRadius: theme.borderRadius.lg,
          ...theme.shadows.sm,
        },
      ]}
    >
      <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
      
      {/* Favorite Button */}
      <TouchableOpacity
        onPress={onFavoritePress}
        style={[
          styles.favoriteButton,
          {
            backgroundColor: theme.isDark ? theme.colors.surface : 'rgba(255, 255, 255, 0.9)',
          },
        ]}
      >
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={18}
          color={isFavorite ? theme.colors.error : theme.colors.textMuted}
        />
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={styles.row}>
          <Text
            style={[styles.title, { color: theme.colors.text, fontSize: theme.typography.sizes.md }]}
            numberOfLines={1}
          >
            {title}
          </Text>
          <Text
            style={[styles.price, { color: theme.colors.primary, fontSize: theme.typography.sizes.md }]}
          >
            ${price.toFixed(2)}
          </Text>
        </View>

        <Text
          style={[styles.description, { color: theme.colors.textMuted, fontSize: theme.typography.sizes.sm }]}
          numberOfLines={2}
        >
          {description}
        </Text>

        <View style={styles.footer}>
          <Ionicons name="star" size={14} color="#F59E0B" />
          <Text
            style={[
              styles.rating,
              { color: theme.colors.textMuted, fontSize: theme.typography.sizes.xs },
            ]}
          >
            {rating}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    marginVertical: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 160,
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  content: {
    padding: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: {
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  price: {
    fontWeight: '700',
  },
  description: {
    lineHeight: 18,
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    marginLeft: 4,
    fontWeight: '600',
  },
});

export default Card;
