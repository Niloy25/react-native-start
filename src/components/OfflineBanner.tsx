import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNetInfo } from '@react-native-community/netinfo';
import { Ionicons } from '@expo/vector-icons';
import useTheme from '../hooks/useTheme';

export const OfflineBanner: React.FC = () => {
  const theme = useTheme();
  const netInfo = useNetInfo();

  // If netInfo.isConnected is null, it means the state is still loading.
  // We only show the banner if it explicitly returns false.
  const isOffline = netInfo.isConnected === false;

  if (!isOffline) return null;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.error }]}>
      <View style={styles.container}>
        <Ionicons name="cloud-offline-outline" size={16} color="#FFFFFF" style={styles.icon} />
        <Text style={styles.text}>You are currently offline. Checking connection...</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    width: '100%',
    position: 'absolute',
    top: 0,
    zIndex: 9999,
    // Add shadow
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Platform.OS === 'ios' ? 4 : 8,
    paddingHorizontal: 16,
  },
  icon: {
    marginRight: 8,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default OfflineBanner;
