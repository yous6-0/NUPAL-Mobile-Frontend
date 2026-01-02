import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type User = {
  email: string;
};

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  hasSeenWelcome: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'auth:user';
const WELCOME_KEY = 'welcome:completed';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasSeenWelcome, setHasSeenWelcome] = useState(false);

  useEffect(() => {
    const restore = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          setUser(JSON.parse(stored));
        }

        const welcomeCompleted = await AsyncStorage.getItem(WELCOME_KEY);
        setHasSeenWelcome(welcomeCompleted === 'true');
      } catch (err) {
        console.warn('Failed to restore auth state', err);
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  const login = async (email: string, password: string) => {
    // Simple mock login: accept a fixed user for now
    const isValid = email.trim().toLowerCase() === 'test@example.com' && password === 'password123';
    if (!isValid) {
      throw new Error('Invalid email or password. Use test@example.com / password123');
    }

    const nextUser: User = { email: email.trim().toLowerCase() };
    setUser(nextUser);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      hasSeenWelcome,
      login,
      logout,
    }),
    [user, loading, hasSeenWelcome],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}






