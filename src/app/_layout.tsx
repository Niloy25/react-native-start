import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Slot, useRouter, useSegments } from 'expo-router';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { store, useAppDispatch, useAppSelector } from '../store';
import { loadPersistedAuth } from '../store/authSlice';
import { loadTheme } from '../store/themeSlice';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { OfflineBanner } from '../components/OfflineBanner';
import useTheme from '../hooks/useTheme';

// Create a single TanStack Query client instance
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1, // retry failed requests once
      refetchOnWindowFocus: false,
    },
  },
});

// Inner navigation controller that handles redirect logic
function NavigationController() {
  const router = useRouter();
  const segments = useSegments();
  const theme = useTheme();

  const { isAuthenticated, isLoading: authLoading } = useAppSelector((state) => state.auth);
  const { isLoading: themeLoading } = useAppSelector((state) => state.theme);
  const dispatch = useAppDispatch();

  // 1. Initial configuration loading
  useEffect(() => {
    dispatch(loadPersistedAuth());
    dispatch(loadTheme());
  }, [dispatch]);

  // 2. Redirect guard logic
  useEffect(() => {
    if (authLoading || themeLoading) return;

    const firstSegment = segments[0] as string | undefined;
    const inAuthGroup = firstSegment === '(auth)';
    const isAtRoot = !firstSegment || firstSegment === 'index' || firstSegment === '';

    if (!isAuthenticated && !inAuthGroup) {
      // User is not authenticated, redirect to Login
      router.replace('/(auth)/login');
    } else if (isAuthenticated && (inAuthGroup || isAtRoot)) {
      // User is already authenticated, redirect to Dashboard
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, authLoading, themeLoading, segments, router]);

  if (authLoading || themeLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.innerContainer, { backgroundColor: theme.colors.background }]}>
      {/* Network offline detection bar */}
      <OfflineBanner />
      
      {/* Light / Dark Mode Status Bar toggler */}
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      
      {/* Slot renders the active matching screen */}
      <Slot />
    </View>
  );
}

// Root Layout wrapping all Providers
export default function RootLayout() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <NavigationController />
        </QueryClientProvider>
      </Provider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerContainer: {
    flex: 1,
  },
});
export const dummyLayoutHack = {};
