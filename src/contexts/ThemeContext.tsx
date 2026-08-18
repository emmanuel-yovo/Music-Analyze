import React, { createContext, useContext, useState, useEffect } from 'react';

export type DisplayMode = 'dark' | 'light' | 'system';

interface ThemeContextType {
  activeAccent: string;
  setActiveAccent: (color: string) => void;
  displayMode: DisplayMode;
  setDisplayMode: (mode: DisplayMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [activeAccent, setActiveAccentState] = useState<string>('#ffffff');
  const [displayMode, setDisplayModeState] = useState<DisplayMode>('dark');
  
  // Initialize from localStorage on mount
  useEffect(() => {
    const savedAccent = localStorage.getItem('theme-accent');
    if (savedAccent) {
      setActiveAccentState(savedAccent);
      document.documentElement.style.setProperty('--color-accent', savedAccent);
    }
    
    const savedMode = localStorage.getItem('theme-mode') as DisplayMode;
    if (savedMode) {
      setDisplayModeState(savedMode);
    }
  }, []);

  // Apply display mode
  useEffect(() => {
    const root = document.documentElement;
    
    if (displayMode === 'light') {
      root.classList.add('light');
    } else if (displayMode === 'dark') {
      root.classList.remove('light');
    } else if (displayMode === 'system') {
      const isSystemLight = window.matchMedia('(prefers-color-scheme: light)').matches;
      if (isSystemLight) {
        root.classList.add('light');
      } else {
        root.classList.remove('light');
      }
    }
    
    localStorage.setItem('theme-mode', displayMode);
  }, [displayMode]);

  const setActiveAccent = (color: string) => {
    setActiveAccentState(color);
    document.documentElement.style.setProperty('--color-accent', color);
    localStorage.setItem('theme-accent', color);
  };

  const setDisplayMode = (mode: DisplayMode) => {
    setDisplayModeState(mode);
  };

  return (
    <ThemeContext.Provider value={{ activeAccent, setActiveAccent, displayMode, setDisplayMode }}>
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
