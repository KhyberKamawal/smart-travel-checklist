import React, { useState, useEffect } from 'react';
import { Moon, Sun, Plane, User, Menu, X, BookmarkCheck } from 'lucide-react';

interface HeaderProps {
  onShowSavedLists: () => void;
}

// Theme management utilities
const getStoredTheme = (): 'light' | 'dark' => {
  if (typeof window === 'undefined') return 'light';
  
  try {
    const stored = localStorage.getItem('travelcheck-theme');
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
    
    // Check system preference if no stored theme
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch (error) {
    console.error('Error reading theme from localStorage:', error);
  }
  
  return 'light';
};

const applyTheme = (theme: 'light' | 'dark') => {
  try {
    const html = document.documentElement;
    
    // Remove existing theme classes
    html.classList.remove('dark', 'light');
    
    // Apply new theme
    if (theme === 'dark') {
      html.classList.add('dark');
      html.setAttribute('data-theme', 'dark');
    } else {
      html.classList.add('light');
      html.setAttribute('data-theme', 'light');
    }
    
    // Store preference
    localStorage.setItem('travelcheck-theme', theme);
    
    // Dispatch custom event for other components
    window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme } }));
    
  } catch (error) {
    console.error('Error applying theme:', error);
  }
};

// Debug function to test theme switching
const debugTheme = () => {
  console.log('Current theme state:', {
    isDark: document.documentElement.classList.contains('dark'),
    dataTheme: document.documentElement.getAttribute('data-theme'),
    localStorage: localStorage.getItem('travelcheck-theme'),
    systemPreference: window.matchMedia('(prefers-color-scheme: dark)').matches
  });
};

export function Header({ onShowSavedLists }: HeaderProps) {
  const [isDark, setIsDark] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isThemeLoading, setIsThemeLoading] = useState(false);
  const [themeError, setThemeError] = useState<string>('');

  // Initialize theme on component mount
  useEffect(() => {
    const storedTheme = getStoredTheme();
    const isDarkTheme = storedTheme === 'dark';
    
    setIsDark(isDarkTheme);
    applyTheme(storedTheme);
    
    // Debug initial theme state
    console.log('Theme initialized:', { storedTheme, isDarkTheme });
    
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = (e: MediaQueryListEvent) => {
      // Only apply system theme if user hasn't manually set a preference
      const hasManualPreference = localStorage.getItem('travelcheck-theme');
      if (!hasManualPreference) {
        const newTheme = e.matches ? 'dark' : 'light';
        setIsDark(e.matches);
        applyTheme(newTheme);
      }
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    
    // Listen for theme changes from other sources
    const handleThemeChange = (e: CustomEvent) => {
      setIsDark(e.detail.theme === 'dark');
    };
    
    window.addEventListener('themeChanged', handleThemeChange as EventListener);
    
    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange);
      window.removeEventListener('themeChanged', handleThemeChange as EventListener);
    };
  }, []);

  const toggleTheme = async () => {
    console.log('Theme toggle clicked, current state:', isDark);
    setIsThemeLoading(true);
    setThemeError('');
    
    try {
      const newTheme = isDark ? 'light' : 'dark';
      console.log('Switching to theme:', newTheme);
      
      setIsDark(!isDark);
      applyTheme(newTheme);
      
      // Add a small delay for smooth transition
      await new Promise(resolve => setTimeout(resolve, 150));
      
      // Verify theme was applied
      const applied = document.documentElement.classList.contains(newTheme === 'dark' ? 'dark' : 'light');
      if (!applied) {
        throw new Error('Theme was not applied correctly');
      }
      
      console.log('Theme successfully changed to:', newTheme);
      
    } catch (error) {
      console.error('Error toggling theme:', error);
      setThemeError('Failed to change theme');
      // Revert state if error occurs
      setIsDark(isDark);
    } finally {
      setIsThemeLoading(false);
    }
  };

  // Test theme function for debugging
  const testTheme = () => {
    debugTheme();
    toggleTheme();
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleSavedListsClick = () => {
    onShowSavedLists();
    closeMobileMenu();
  };

  return (
    <header className="glass border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50 shadow-lg transition-colors duration-300">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 fade-in-left">
            <div className="travel-gradient p-3 rounded-xl shadow-lg hover-glow transition-transform duration-300 hover:scale-105">
              <Plane className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">
              TravelCheck
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6 fade-in-right">
            <button 
              className="flex items-center text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-300 hover-lift px-4 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20"
              onClick={() => {/* Add functionality for My Trips */}}
            >
              <User className="h-4 w-4 mr-2" />
              My Trips
            </button>
            <button 
              onClick={onShowSavedLists}
              className="flex items-center text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-300 hover-lift px-4 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20"
            >
              <BookmarkCheck className="h-4 w-4 mr-2" />
              <span>Saved Lists</span>
            </button>
            <button
              onClick={toggleTheme}
              disabled={isThemeLoading}
              className={`p-3 rounded-xl transition-all duration-300 hover-lift focus-visible disabled:opacity-50 disabled:cursor-not-allowed ${
                themeError 
                  ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
              title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
              onDoubleClick={testTheme}
            >
              {isThemeLoading ? (
                <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            
            {/* Theme Error Display */}
            {themeError && (
              <div className="absolute top-full mt-2 right-0 bg-red-50 border border-red-200 text-red-800 px-3 py-1 rounded-lg text-xs">
                {themeError}
              </div>
            )}
            <button 
              className="btn-primary transition-all duration-300"
              onClick={() => {/* Add sign in functionality */}}
            >
              <User className="h-4 w-4 mr-2" />
              <span>Sign In</span>
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-3 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 transition-all duration-300 hover-lift focus-visible"
            aria-label="Toggle mobile menu"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <nav className="md:hidden mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 glass rounded-xl p-4 fade-in-down">
            <div className="flex flex-col space-y-3">
              <button 
                className="text-left text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-300 p-3 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 hover-lift"
                onClick={() => {
                  /* Add My Trips functionality */
                  closeMobileMenu();
                }}
              >
                <User className="h-4 w-4 mr-2 inline" />
                My Trips
              </button>
              <button 
                onClick={handleSavedListsClick}
                className="flex items-center text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-300 p-3 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 hover-lift"
              >
                <BookmarkCheck className="h-4 w-4 mr-2" />
                <span>Saved Lists</span>
              </button>
              <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={toggleTheme}
                  disabled={isThemeLoading}
                  className={`p-3 rounded-xl transition-all duration-300 hover-lift focus-visible disabled:opacity-50 disabled:cursor-not-allowed ${
                    themeError 
                      ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                  aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
                >
                  {isThemeLoading ? (
                    <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : isDark ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </button>
                <button 
                  className="btn-primary transition-all duration-300"
                  onClick={() => {
                    /* Add sign in functionality */
                    closeMobileMenu();
                  }}
                >
                  <User className="h-4 w-4 mr-2" />
                  <span>Sign In</span>
                </button>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}