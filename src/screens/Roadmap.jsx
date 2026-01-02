import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function RoadmapScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Roadmap</Text>
      {/* Add the roadmap content here */}
      <Text>Roadmap content coming soon!</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
  },
});
