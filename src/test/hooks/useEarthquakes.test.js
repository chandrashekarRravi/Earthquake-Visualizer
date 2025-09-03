import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useEarthquakes } from '../../hooks/useEarthquakes';
import { mockEarthquakeGeoJSON, mockTransformedEarthquakes, createMockFetch } from '../mocks/earthquakeData';

describe('useEarthquakes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = createMockFetch(mockEarthquakeGeoJSON);
  });

  it('should fetch and transform earthquake data successfully', async () => {
    const { result } = renderHook(() => 
      useEarthquakes({ window: 'day', minMag: 0, search: '' })
    );

    // Initially loading
    expect(result.current.loading).toBe(true);
    expect(result.current.earthquakes).toEqual([]);
    expect(result.current.error).toBe(null);

    // Wait for data to load
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Check transformed data
    expect(result.current.earthquakes).toHaveLength(3);
    expect(result.current.earthquakes[0]).toMatchObject({
      id: 'ci40317247',
      mag: 4.5,
      place: '15km NE of Ridgecrest, California',
      lat: 35.6833,
      lng: -117.4695,
      depth: 8.21,
    });
    expect(result.current.total).toBe(3);
    expect(result.current.filtered).toBe(3);
  });

  it('should filter earthquakes by minimum magnitude', async () => {
    const { result } = renderHook(() => 
      useEarthquakes({ window: 'day', minMag: 4.0, search: '' })
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Should filter out earthquakes < 4.0 magnitude
    expect(result.current.earthquakes).toHaveLength(2);
    expect(result.current.earthquakes.every(eq => eq.mag >= 4.0)).toBe(true);
    expect(result.current.total).toBe(3);
    expect(result.current.filtered).toBe(2);
  });

  it('should filter earthquakes by search term', async () => {
    const { result } = renderHook(() => 
      useEarthquakes({ window: 'day', minMag: 0, search: 'california' })
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Should only return California earthquake
    expect(result.current.earthquakes).toHaveLength(1);
    expect(result.current.earthquakes[0].place).toContain('California');
    expect(result.current.total).toBe(3);
    expect(result.current.filtered).toBe(1);
  });

  it('should handle fetch errors gracefully', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => 
      useEarthquakes({ window: 'day', minMag: 0, search: '' })
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe('Network error');
    expect(result.current.earthquakes).toEqual([]);
  });

  it('should handle HTTP errors', async () => {
    global.fetch = createMockFetch(null, false, 404);

    const { result } = renderHook(() => 
      useEarthquakes({ window: 'day', minMag: 0, search: '' })
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toContain('Failed to fetch earthquake data');
    expect(result.current.earthquakes).toEqual([]);
  });

  it('should use correct API endpoint for different time windows', () => {
    renderHook(() => useEarthquakes({ window: 'week', minMag: 0, search: '' }));
    
    expect(global.fetch).toHaveBeenCalledWith(
      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson'
    );

    vi.clearAllMocks();

    renderHook(() => useEarthquakes({ window: 'month', minMag: 0, search: '' }));
    
    expect(global.fetch).toHaveBeenCalledWith(
      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.geojson'
    );
  });

  it('should debounce search input', async () => {
    const { result, rerender } = renderHook(
      ({ search }) => useEarthquakes({ window: 'day', minMag: 0, search }),
      { initialProps: { search: '' } }
    );

    // Initially no search
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.filtered).toBe(3);

    // Change search multiple times quickly
    rerender({ search: 'ca' });
    rerender({ search: 'cal' });
    rerender({ search: 'california' });

    // Should still show all results immediately (debounced)
    expect(result.current.filtered).toBe(3);

    // Wait for debounce delay
    await waitFor(() => expect(result.current.filtered).toBe(1), { timeout: 500 });
  });
});