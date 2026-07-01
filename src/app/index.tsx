import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

export default function EntryScreen() {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#4F46E5" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
  },
});
export const dummyEntryHack = {};
