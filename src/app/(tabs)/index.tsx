import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store';
import { addFavorite, removeFavorite, ProductItem } from '../../store/favoritesSlice';
import { useFetchProducts, useFetchCategories } from '../../services/apiQueries';
import useTheme from '../../hooks/useTheme';
import Card from '../../components/Card';

export default function DashboardScreen() {
  const theme = useTheme();
  const router = useRouter();
  const dispatch = useAppDispatch();
  
  const favorites = useAppSelector((state) => state.favorites.items);
  const user = useAppSelector((state) => state.auth.user);

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  // TanStack Queries
  const {
    data: productsData,
    isLoading: loadingProducts,
    isError: errorProducts,
    refetch: refetchProducts,
  } = useFetchProducts({
    q: search,
    category: activeCategory,
  });

  const { data: categories = [] } = useFetchCategories();

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetchProducts();
    setRefreshing(false);
  };

  const handleFavoriteToggle = (product: ProductItem) => {
    const isFav = favorites.some((item) => item.id === product.id);
    if (isFav) {
      dispatch(removeFavorite(product.id));
    } else {
      dispatch(addFavorite(product));
    }
  };

  const renderProduct = ({ item }: { item: ProductItem }) => {
    const isFav = favorites.some((fav) => fav.id === item.id);
    return (
      <Card
        title={item.title}
        description={item.description}
        price={item.price}
        imageUrl={item.imageUrl}
        rating={item.rating}
        isFavorite={isFav}
        onPress={() => router.push(`/item/${item.id}`)}
        onFavoritePress={() => handleFavoriteToggle(item)}
      />
    );
  };

  const renderSkeleton = () => (
    <View style={styles.skeletonContainer}>
      {[1, 2, 3].map((key) => (
        <View
          key={key}
          style={[
            styles.skeletonCard,
            { backgroundColor: theme.colors.card, borderColor: theme.colors.border },
          ]}
        >
          <View style={[styles.skeletonImage, { backgroundColor: theme.colors.border }]} />
          <View style={styles.skeletonContent}>
            <View style={[styles.skeletonTitle, { backgroundColor: theme.colors.border }]} />
            <View style={[styles.skeletonDesc, { backgroundColor: theme.colors.border }]} />
            <View style={[styles.skeletonDesc, { backgroundColor: theme.colors.border, width: '60%' }]} />
          </View>
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      
      {/* Header Info */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: theme.colors.textMuted }]}>Hello,</Text>
          <Text style={[styles.username, { color: theme.colors.text }]}>
            {user?.name || 'Guest User'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/profile')}
          style={[styles.avatarButton, { borderColor: theme.colors.border }]}
        >
          {user?.avatarUrl ? (
            <FlatList
              data={[{ uri: user.avatarUrl }]}
              keyExtractor={(item) => item.uri}
              renderItem={({ item }) => (
                <View style={styles.avatarImagePlaceholder}>
                  {/* Simplification: using standard display container */}
                  <Ionicons name="person-circle" size={40} color={theme.colors.primary} />
                </View>
              )}
              style={styles.avatarList}
            />
          ) : (
            <Ionicons name="person-circle-outline" size={32} color={theme.colors.textMuted} />
          )}
        </TouchableOpacity>
      </View>

      {/* Search Input */}
      <View
        style={[
          styles.searchContainer,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.borderRadius.md,
          },
        ]}
      >
        <Ionicons name="search-outline" size={20} color={theme.colors.textLight} style={styles.searchIcon} />
        <TextInput
          placeholder="Search products..."
          placeholderTextColor={theme.colors.textLight}
          value={search}
          onChangeText={setSearch}
          style={[styles.searchInput, { color: theme.colors.text }]}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={theme.colors.textLight} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Categories Filter list */}
      <View style={styles.categoriesContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
        >
          {categories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <TouchableOpacity
                key={category}
                onPress={() => setActiveCategory(category)}
                style={[
                  styles.categoryTag,
                  {
                    backgroundColor: isActive ? theme.colors.primary : theme.colors.surface,
                    borderColor: isActive ? theme.colors.primary : theme.colors.border,
                    borderRadius: theme.borderRadius.full,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    {
                      color: isActive ? '#FFFFFF' : theme.colors.textMuted,
                      fontWeight: isActive ? '700' : '500',
                    },
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Products list */}
      {loadingProducts && !refreshing ? (
        renderSkeleton()
      ) : errorProducts ? (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={theme.colors.error} />
          <Text style={[styles.errorText, { color: theme.colors.text }]}>Failed to load products</Text>
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => { refetchProducts(); }}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={productsData?.products}
          keyExtractor={(item) => item.id}
          renderItem={renderProduct}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={theme.colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="file-tray-outline" size={48} color={theme.colors.textLight} />
              <Text style={[styles.emptyText, { color: theme.colors.textMuted }]}>
                No products found matching your search.
              </Text>
            </View>
          }
        />
      )}

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  greeting: {
    fontSize: 14,
    fontWeight: '500',
  },
  username: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  avatarButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarList: {
    width: '100%',
    height: '100%',
  },
  avatarImagePlaceholder: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginVertical: 12,
    paddingHorizontal: 12,
    height: 46,
    borderWidth: 1,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    padding: 0,
    fontSize: 15,
  },
  categoriesContainer: {
    height: 40,
    marginBottom: 8,
  },
  categoriesScroll: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  categoryTag: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 13,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  skeletonContainer: {
    paddingHorizontal: 20,
  },
  skeletonCard: {
    height: 240,
    borderWidth: 1,
    borderRadius: 12,
    marginVertical: 8,
    overflow: 'hidden',
  },
  skeletonImage: {
    width: '100%',
    height: 150,
  },
  skeletonContent: {
    padding: 12,
  },
  skeletonTitle: {
    width: '40%',
    height: 16,
    borderRadius: 4,
    marginBottom: 8,
  },
  skeletonDesc: {
    width: '90%',
    height: 12,
    borderRadius: 4,
    marginBottom: 6,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 16,
  },
  retryButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});
