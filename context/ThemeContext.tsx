import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { View, useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';

type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeContextType {
  theme: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: ThemeMode) => Promise<void>;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = 'theme-mode';

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const systemColorScheme = useColorScheme();
  const [theme, setThemeState] = useState<ThemeMode>('system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');
  const [loaded, setLoaded] = useState(false);

  // Load saved theme on mount
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const saved = await SecureStore.getItemAsync(STORAGE_KEY);
        if (saved) {
          setThemeState(saved as ThemeMode);
        }
      } catch (error) {
        console.error('Failed to load theme:', error);
      } finally {
        setLoaded(true);
      }
    };
    loadTheme();
  }, []);

  // Resolve theme based on system preference when in 'system' mode
  // Also update immediately when theme changes (not just system)
  useEffect(() => {
    if (!loaded) return;
    const resolved = theme === 'system'
      ? (systemColorScheme === 'dark' ? 'dark' : 'light')
      : theme;
    setResolvedTheme(resolved);
  }, [theme, systemColorScheme, loaded]);

  const setTheme = async (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    // Immediately update resolvedTheme for instant UI feedback
    const resolved = newTheme === 'system'
      ? (systemColorScheme === 'dark' ? 'dark' : 'light')
      : newTheme;
    setResolvedTheme(resolved);
    try {
      await SecureStore.setItemAsync(STORAGE_KEY, newTheme);
    } catch (error) {
      console.error('Failed to save theme:', error);
    }
  };

  // Dynamic className on root View - standard NativeWind approach
  const themeClass = loaded && resolvedTheme === 'dark' ? 'dark will-change-variable' : 'will-change-variable';

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      <View className={themeClass} style={{ flex: 1 }}>
        {children}
      </View>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};