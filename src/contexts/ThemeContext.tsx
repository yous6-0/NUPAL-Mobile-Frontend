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
  muted: string;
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
  muted: '#64748b',
};



const defaultTheme: ThemeContextType = {
  isDark: false,
  colors: defaultColors,
  toggleTheme: () => { },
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
    muted: isDark ? '#94a3b8' : '#64748b',
  };

  return (
    <ThemeContext.Provider value={{ isDark, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// 6. Hook to use theme
export const useTheme = () => useContext(ThemeContext);
