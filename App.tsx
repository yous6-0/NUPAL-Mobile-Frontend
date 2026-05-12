import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppNavigator } from './src/navigation/AppNavigator';
import { AuthProvider } from './src/auth/AuthContext';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import React, { useEffect } from 'react';
import { testBackendConnection } from './src/utils/testConnection';

function AppContent() {
  const { isDark } = useTheme();

  useEffect(() => {
    // Only test backend connection in development mode
    if (__DEV__) {
      testBackendConnection();
    }
  }, []);

  return (
    <>
      <AppNavigator />
      {/* StatusBar style changes based on theme */}
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
