import { useState, useEffect } from 'react';

/**
 * Custom hook for localStorage persistence with error handling
 * @param {string} key - localStorage key
 * @param {any} defaultValue - default value if localStorage is empty
 * @returns {[value, setValue]} - current value and setter function
 */
export const useLocalStorage = (key, defaultValue) => {
  // Initialize state with value from localStorage or default
  const [value, setValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return defaultValue;
    }
  });

  // Update localStorage when value changes
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, value]);

  return [value, setValue];
};

/**
 * Hook for persisting earthquake filter preferences
 */
export const useEarthquakeFilters = () => {
  const [filters, setFilters] = useLocalStorage('earthquake-filters', {
    timeWindow: 'day',
    minMag: 0,
    search: '',
    autoRefresh: false
  });

  const updateFilter = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const resetFilters = () => {
    setFilters({
      timeWindow: 'day',
      minMag: 0,
      search: '',
      autoRefresh: false
    });
  };

  return {
    ...filters,
    updateFilter,
    resetFilters
  };
};