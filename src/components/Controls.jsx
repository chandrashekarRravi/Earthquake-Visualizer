import { useState } from 'react';
import { Search, RefreshCw, Filter, Clock, ChevronLeft, RotateCcw, BarChart3, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

const Controls = ({ 
  timeWindow, 
  onTimeWindowChange, 
  minMag, 
  onMinMagChange, 
  search, 
  onSearchChange, 
  autoRefresh, 
  onAutoRefreshChange, 
  onRefetch,
  isLoading,
  earthquakeCount,
  totalCount,
  isCollapsed,
  onToggleCollapsed
}) => {
  const [searchId] = useState('earthquake-search');
  const [magnitudeId] = useState('magnitude-slider');

  // Reset all filters
  const handleResetFilters = () => {
    onTimeWindowChange('day');
    onMinMagChange(0);
    onSearchChange('');
  };

  // Keyboard navigation handler
  const handleKeyDown = (e, action) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  };

  return (
    <>
      {/* Mobile/Desktop Toggle Button */}
      <Button
        variant="outline"
        size="sm"
        className="fixed top-20 left-4 z-[1000] lg:hidden bg-card/95 backdrop-blur border-border"
        onClick={onToggleCollapsed}
        aria-label={`${isCollapsed ? 'Show' : 'Hide'} earthquake controls`}
        aria-expanded={!isCollapsed}
      >
        <ChevronLeft className={`w-4 h-4 transition-transform ${isCollapsed ? 'rotate-180' : ''}`} />
      </Button>

      {/* Controls Panel */}
      <nav 
        className={`
          fixed lg:static top-0 left-0 h-screen lg:h-auto w-80 lg:w-full
          bg-card border-r lg:border-r-0 border-border z-[999] lg:z-auto
          transform transition-transform duration-300 ease-in-out
          ${isCollapsed ? '-translate-x-full lg:translate-x-0' : 'translate-x-0'}
          overflow-y-auto lg:overflow-visible
        `}
        aria-label="Earthquake filtering controls"
        role="navigation"
      >
        <div className="p-4 space-y-6">
          
          {/* Header - Mobile only */}
          <div className="lg:hidden flex items-center justify-between border-b border-border pb-4">
            <h2 className="font-semibold text-foreground" id="controls-heading">Controls</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggleCollapsed}
              aria-label="Close controls panel"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </div>

          {/* Live Statistics */}
          <Card className="p-4 bg-gradient-depth" role="region" aria-labelledby="stats-heading">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <BarChart3 className="w-4 h-4 text-primary" />
                <h3 id="stats-heading" className="font-semibold text-primary text-sm">Live Statistics</h3>
              </div>
              <div className="flex items-center justify-between" role="group" aria-label="Earthquake statistics">
                <div className="text-sm text-muted-foreground">Showing</div>
                <Badge variant="secondary" className="font-semibold">
                  {earthquakeCount}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">Total</div>
                <Badge variant="outline" className="font-semibold">
                  {totalCount}
                </Badge>
              </div>
            </div>
          </Card>
          
          <Separator />

          {/* Filters Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-medium text-foreground text-sm">Filters</h3>
            </div>

            {/* Time Window */}
            <div className="space-y-2" role="group" aria-labelledby="timewindow-label">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <label id="timewindow-label" className="text-sm font-medium text-foreground">
                  Time Window
                </label>
              </div>
            <Select 
              value={timeWindow} 
              onValueChange={onTimeWindowChange}
              aria-label="Select earthquake time window"
            >
              <SelectTrigger className="w-full" aria-describedby="timewindow-desc">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Last 24 Hours</SelectItem>
                <SelectItem value="week">Last 7 Days</SelectItem>
                <SelectItem value="month">Last 30 Days</SelectItem>
              </SelectContent>
            </Select>
            <div id="timewindow-desc" className="sr-only">
              Filter earthquakes by time period
              </div>
            </div>

            {/* Magnitude Filter */}
            <div className="space-y-3" role="group" aria-labelledby={magnitudeId}>
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
                <label 
                  htmlFor={magnitudeId} 
                  className="text-sm font-medium text-foreground"
                >
                  Minimum Magnitude: {minMag.toFixed(1)}
                </label>
              </div>
            <Slider
              id={magnitudeId}
              value={[minMag]}
              onValueChange={(value) => onMinMagChange(value[0])}
              max={8}
              min={0}
              step={0.1}
              className="w-full"
              aria-label={`Minimum earthquake magnitude: ${minMag.toFixed(1)}`}
              aria-describedby="magnitude-desc"
            />
            <div className="flex justify-between text-xs text-muted-foreground" aria-hidden="true">
              <span>0.0</span>
              <span>8.0</span>
            </div>
            <div id="magnitude-desc" className="sr-only">
              Use arrow keys or drag to adjust minimum earthquake magnitude from 0.0 to 8.0
              </div>
            </div>

            {/* Search */}
            <div className="space-y-2" role="group" aria-labelledby="search-label">
              <div className="flex items-center space-x-2">
                <Search className="w-4 h-4 text-muted-foreground" />
                <label htmlFor={searchId} className="text-sm font-medium text-foreground">
                  Search Location
                </label>
              </div>
            <div className="relative">
              <Search 
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" 
                aria-hidden="true" 
              />
              <Input
                id={searchId}
                type="text"
                placeholder="e.g., California, Japan..."
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-9"
                aria-describedby="search-desc"
              />
            </div>
            <div id="search-desc" className="sr-only">
              Search earthquakes by location name or region
              </div>
            </div>
          </div>

          <Separator />

          {/* Auto-refresh Section */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <RefreshCw className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-medium text-foreground text-sm">Auto-refresh</h3>
            </div>
            <div className="flex items-center justify-between" role="group" aria-labelledby="autorefresh-label">
              <div>
                <div id="autorefresh-label" className="text-sm text-foreground">Enable auto-refresh</div>
                <div className="text-xs text-muted-foreground">Updates every 5 minutes</div>
              </div>
              <Switch
                checked={autoRefresh}
                onCheckedChange={onAutoRefreshChange}
                aria-label={`${autoRefresh ? 'Disable' : 'Enable'} automatic refresh`}
              />
            </div>
          </div>

          <Separator />

          {/* Action Buttons */}
          <div className="space-y-2">
            <Button
              onClick={onRefetch}
              disabled={isLoading}
              variant="outline"
              className="w-full"
              aria-label={isLoading ? 'Loading earthquake data' : 'Refresh earthquake data'}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh Data
            </Button>
            
            <Button
              onClick={handleResetFilters}
              variant="ghost"
              size="sm"
              className="w-full text-muted-foreground"
              aria-label="Reset all filters to default values"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset Filters
            </Button>
          </div>

          {/* Legend - Mobile Only */}
          <div className="block md:hidden">
            <Separator />
            <div className="space-y-3">
              <h3 className="font-semibold text-foreground text-sm">🌍 Magnitude Legend</h3>
              <div className="space-y-2 text-sm" role="list" aria-label="Earthquake magnitude color coding">
                <div className="flex items-center justify-between" role="listitem">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-earthquake-low" aria-label="Green indicator"></div>
                    <span className="text-muted-foreground">🟢 Minor</span>
                  </div>
                  <Badge variant="outline" className="text-xs">{"< 3.0"}</Badge>
                </div>
                <div className="flex items-center justify-between" role="listitem">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-earthquake-medium" aria-label="Orange indicator"></div>
                    <span className="text-muted-foreground">🟠 Moderate</span>
                  </div>
                  <Badge variant="outline" className="text-xs">3.0 – 4.9</Badge>
                </div>
                <div className="flex items-center justify-between" role="listitem">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-earthquake-high" aria-label="Red indicator"></div>
                    <span className="text-muted-foreground">🔴 Strong</span>
                  </div>
                  <Badge variant="outline" className="text-xs">≥ 5.0</Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Backdrop for mobile */}
      {!isCollapsed && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[998] lg:hidden"
          onClick={onToggleCollapsed}
          aria-label="Close controls panel"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => handleKeyDown(e, onToggleCollapsed)}
        />
      )}
    </>
  );
};

export default Controls;