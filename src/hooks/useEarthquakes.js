import { useState, useEffect, useCallback, useMemo } from 'react';

const API_ENDPOINTS = {
  day: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson',
  week: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson',
  month: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.geojson'
};

const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

export const useEarthquakes = ({ window = 'day', minMag = 0, search = '' }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const debouncedSearch = useDebounce(search, 300);

  const fetchEarthquakes = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(API_ENDPOINTS[window]);
      if (!response.ok) {
        throw new Error(`Failed to fetch earthquake data: ${response.statusText}`);
      }
      
      const geojson = await response.json();
      
      // Transform GeoJSON to array format
      const earthquakes = geojson.features.map(feature => ({
        id: feature.id,
        mag: feature.properties.mag || 0,
        place: feature.properties.place || 'Unknown location',
        time: feature.properties.time,
        url: feature.properties.url,
        lat: feature.geometry.coordinates[1],
        lng: feature.geometry.coordinates[0],
        depth: feature.geometry.coordinates[2] || 0
      }));
      
      setData(earthquakes);
    } catch (err) {
      console.error('Error fetching earthquakes:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [window]);

  // Filter earthquakes based on magnitude and search
  const filteredData = useMemo(() => {
    return data.filter(earthquake => {
      const meetsMinMag = earthquake.mag >= minMag;
      const meetsSearch = debouncedSearch 
        ? earthquake.place.toLowerCase().includes(debouncedSearch.toLowerCase())
        : true;
      
      return meetsMinMag && meetsSearch;
    });
  }, [data, minMag, debouncedSearch]);

  useEffect(() => {
    fetchEarthquakes();
  }, [fetchEarthquakes]);

  return {
    earthquakes: filteredData,
    loading,
    error,
    refetch: fetchEarthquakes,
    total: data.length,
    filtered: filteredData.length
  };
};