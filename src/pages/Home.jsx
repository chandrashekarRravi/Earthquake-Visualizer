import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useEarthquakes } from '../hooks/useEarthquakes';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Header from '../components/Header';
import Controls from '../components/Controls';
import MapView from '../components/MapView';
import Loader from '../components/Loader';
import Legend from '../components/Legend';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

const Home = () => {
  // Persistent filters using localStorage
  const [filters, setFilters] = useLocalStorage('earthquake-filters', {
    timeWindow: 'day',
    minMag: 0,
    search: '',
    autoRefresh: false
  });

  const { timeWindow, minMag, search, autoRefresh } = filters;

  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  }, [setFilters]);
  
  const [isControlsCollapsed, setIsControlsCollapsed] = useState(true);
  
  const { earthquakes, loading, error, refetch, total, filtered } = useEarthquakes({
    window: timeWindow,
    minMag,
    search
  });

  // Auto-refresh functionality
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      refetch();
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(interval);
  }, [autoRefresh, refetch]);

  const handleAutoRefreshToggle = useCallback(() => {
    updateFilter('autoRefresh', !autoRefresh);
  }, [autoRefresh, updateFilter]);

  const handleTimeWindowChange = useCallback((value) => {
    updateFilter('timeWindow', value);
  }, [updateFilter]);

  const handleMinMagChange = useCallback((value) => {
    updateFilter('minMag', value);
  }, [updateFilter]);

  const handleSearchChange = useCallback((value) => {
    updateFilter('search', value);
  }, [updateFilter]);

  const handleToggleControls = useCallback(() => {
    setIsControlsCollapsed(prev => !prev);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-depth">
      <Header />
      
      <main className="flex h-[calc(100vh-76px)]" role="main">
        {/* Controls Sidebar */}
        <aside 
          className="lg:w-80 lg:flex-shrink-0"
          aria-label="Earthquake filter controls"
        >
          <Controls
            timeWindow={timeWindow}
            onTimeWindowChange={handleTimeWindowChange}
            minMag={minMag}
            onMinMagChange={handleMinMagChange}
            search={search}
            onSearchChange={handleSearchChange}
            autoRefresh={autoRefresh}
            onAutoRefreshChange={handleAutoRefreshToggle}
            onRefetch={refetch}
            isLoading={loading}
            earthquakeCount={filtered}
            totalCount={total}
            isCollapsed={isControlsCollapsed}
            onToggleCollapsed={handleToggleControls}
          />
        </aside>

        {/* Map Container */}
        <section 
          className="flex-1 relative" 
          aria-label="Interactive earthquake map"
        >
          {/* Error Banner */}
          {error && (
            <div className="absolute top-4 left-4 right-4 z-[1000]" role="alert">
              <Alert variant="destructive" className="bg-destructive/90 backdrop-blur border-destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription className="flex items-center justify-between">
                  <span>{error}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={refetch}
                    className="ml-2 bg-background/20"
                    aria-label="Retry loading earthquake data"
                  >
                    <RefreshCw className="w-3 h-3 mr-1" />
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            </div>
          )}

          {/* Loading Overlay */}
          {loading && <Loader />}

          {/* Map */}
          <MapView earthquakes={earthquakes} />
          
          {/* Legend */}
          <Legend />
          
          {/* Auto-refresh Indicator */}
          {autoRefresh && !loading && (
            <div 
              className="absolute top-4 right-4 z-[1000]" 
              role="status" 
              aria-live="polite"
            >
              <div className="bg-card/90 backdrop-blur border border-border rounded-lg px-3 py-2 shadow-lg">
                <div className="flex items-center space-x-2 text-sm">
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse" aria-hidden="true"></div>
                  <span className="text-foreground font-medium">Auto-refresh enabled</span>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Home;