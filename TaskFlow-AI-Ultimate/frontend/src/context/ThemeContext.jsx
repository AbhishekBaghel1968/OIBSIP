import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'cyber';
  });

  const [glassmorphism, setGlassmorphism] = useState(() => {
    return localStorage.getItem('glassmorphism') !== 'false'; // defaults to true
  });

  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem('sound_enabled') !== 'false'; // defaults to true
  });

  useEffect(() => {
    const root = document.documentElement;
    
    // Clear theme classes
    root.classList.remove('dark', 'cyber', 'synthwave', 'glass-dark', 'emerald', 'sakura');
    
    // Add active theme class
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'cyber') {
      root.classList.add('cyber');
    } else if (theme === 'synthwave') {
      root.classList.add('synthwave');
    } else if (theme === 'glass-dark') {
      root.classList.add('glass-dark');
    } else if (theme === 'emerald') {
      root.classList.add('emerald');
    } else if (theme === 'sakura') {
      root.classList.add('sakura');
    }
    
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('glassmorphism', glassmorphism);
  }, [glassmorphism]);

  useEffect(() => {
    localStorage.setItem('sound_enabled', soundEnabled);
  }, [soundEnabled]);

  const toggleTheme = (selectedTheme) => {
    if (['light', 'dark', 'cyber', 'synthwave', 'glass-dark', 'emerald', 'sakura'].includes(selectedTheme)) {
      setTheme(selectedTheme);
    }
  };

  return (
    <ThemeContext.Provider value={{ 
      theme, 
      setTheme: toggleTheme, 
      glassmorphism, 
      setGlassmorphism,
      soundEnabled,
      setSoundEnabled
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
