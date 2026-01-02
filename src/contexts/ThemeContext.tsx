<<<<<<< HEAD
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';

type ThemeMode = 'light' | 'dark';

interface Theme {
    mode: ThemeMode;
    colors: {
        // Background colors
        background: string;
        surface: string;
        card: string;

        // Text colors
        text: string;
        textSecondary: string;
        textTertiary: string;

        // Primary colors
        primary: string;
        primaryLight: string;
        primaryDark: string;

        // Status colors
        success: string;
        warning: string;
        error: string;
        info: string;

        // Border and divider colors
        border: string;
        divider: string;

        // Interactive colors
        active: string;
        inactive: string;
        disabled: string;

        // Overlay colors
        overlay: string;
        shadow: string;
    };
}

const lightTheme: Theme = {
    mode: 'light',
    colors: {
        background: '#f8fafc',
        surface: '#ffffff',
        card: '#ffffff',

        text: '#1e293b',
        textSecondary: '#64748b',
        textTertiary: '#94a3b8',

        primary: '#3b82f6',
        primaryLight: '#60a5fa',
        primaryDark: '#2563eb',

        success: '#10b981',
        warning: '#f59e0b',
        error: '#ef4444',
        info: '#3b82f6',

        border: '#e2e8f0',
        divider: '#f1f5f9',

        active: '#3b82f6',
        inactive: '#64748b',
        disabled: '#cbd5e1',

        overlay: 'rgba(0, 0, 0, 0.5)',
        shadow: '#000000',
    },
};

const darkTheme: Theme = {
    mode: 'dark',
    colors: {
        background: '#0f172a',
        surface: '#1e293b',
        card: '#1e293b',

        text: '#f1f5f9',
        textSecondary: '#cbd5e1',
        textTertiary: '#94a3b8',

        primary: '#60a5fa',
        primaryLight: '#93c5fd',
        primaryDark: '#3b82f6',

        success: '#34d399',
        warning: '#fbbf24',
        error: '#f87171',
        info: '#60a5fa',

        border: '#334155',
        divider: '#1e293b',

        active: '#60a5fa',
        inactive: '#94a3b8',
        disabled: '#475569',

        overlay: 'rgba(0, 0, 0, 0.7)',
        shadow: '#000000',
    },
};

interface ThemeContextType {
    theme: Theme;
    isDark: boolean;
    toggleTheme: () => void;
    setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const systemColorScheme = useColorScheme();
    const [themeMode, setThemeMode] = useState<ThemeMode>('light');

    const theme = themeMode === 'dark' ? darkTheme : lightTheme;
    const isDark = themeMode === 'dark';

    const toggleTheme = () => {
        setThemeMode(prev => prev === 'light' ? 'dark' : 'light');
    };

    return (
        <ThemeContext.Provider value={{ theme, isDark, toggleTheme, setThemeMode }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
=======
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Appearance } from 'react-native';

// 1. Define the type for colors
export interface Colors {
  background: string;
  card: string;
  text: string;
  border: string;
  primary: string;
  danger: string;
}

// 2. Define the context type
export interface ThemeContextType {
  isDark: boolean;
  colors: Colors;
  toggleTheme: () => void;
}

// 3. Provide default values
const defaultColors: Colors = {
  background: '#f8fafc',
  card: '#ffffff',
  text: '#1e293b',
  border: '#e2e8f0',
  primary: '#3b82f6',
  danger: '#ef4444',
};



const defaultTheme: ThemeContextType = {
  isDark: false,
  colors: defaultColors,
  toggleTheme: () => {},
};

// 4. Create the context
export const ThemeContext = createContext<ThemeContextType>(defaultTheme);

// 5. ThemeProvider component
export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const colorScheme = Appearance.getColorScheme();
  const [isDark, setIsDark] = useState(colorScheme === 'dark');

  const toggleTheme = () => setIsDark(prev => !prev);

  const colors: Colors = {
    background: isDark ? '#1e293b' : '#f8fafc',
    card: isDark ? '#334155' : '#ffffff',
    text: isDark ? '#f8fafc' : '#1e293b',
    border: isDark ? '#475569' : '#e2e8f0',
    primary: '#3b82f6',
    danger: '#ef4444',
  };

  return (
    <ThemeContext.Provider value={{ isDark, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// 6. Hook to use theme
export const useTheme = () => useContext(ThemeContext);
>>>>>>> feature/welcome-flow
