import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store';
import { removeFavorite, ProductItem } from '../../store/favoritesSlice';
import useTheme from '../../hooks/useTheme';
import Card from '../../components/Card';

export default function FavoritesScreen() {
  const theme = useTheme();
  const router = useRouter();
  const dispatch = useAppDispatch();
  
  const favorites = useAppSelector((state) => state.favorites.items);

  const handleRemoveFavorite = (id: string) => {
    dispatch(removeFavorite(id));
  };

  const renderProduct = ({ item }: { item: ProductItem }) => {
    return (
      <Card
        title={item.title}
        description={item.description}
        price={item.price}
        imageUrl={item.imageUrl}
        rating={item.rating}
        isFavorite={true}
        onPress={() => router.push(`/item/${item.id}`)}
        onFavoritePress={() => handleRemoveFavorite(item.id)}
      />
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={[styles.iconBg, { backgroundColor: theme.colors.primaryLight }]}>
            <Ionicons name="heart-dislike-outline" size={48} color={theme.colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>No Favorites Yet</Text>
          <Text style={[styles.emptySubtitle, { color: theme.colors.textMuted }]}>
            Products you bookmark will show up here. Browse the home tab and add some items to your favorites.
          </Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          renderItem={renderProduct}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  iconBg: {
    width: 90,
    height: 90,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});
