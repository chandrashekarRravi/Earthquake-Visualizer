import { MapContainer, TileLayer, CircleMarker, Popup, ZoomControl } from 'react-leaflet';
import { ExternalLink, MapPin, Clock, Crosshair } from 'lucide-react';
import { getMarkerStyle, isRecentEarthquake, getMagnitudeLabel } from '../lib/mapping';
import { formatMagnitude, formatDepth, formatTime } from '../lib/formatters';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import 'leaflet/dist/leaflet.css';

const MapView = ({ earthquakes }) => {
  const defaultCenter = [39.8283, -98.5795]; // Center of US
  const defaultZoom = 4;
  const { toast } = useToast();
  const [map, setMap] = useState(null);
  const [userLocation, setUserLocation] = useState(null);

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Geolocation not supported",
        description: "Your browser doesn't support geolocation.",
        variant: "destructive"
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation([latitude, longitude]);
        if (map) {
          map.setView([latitude, longitude], 8);
        }
        toast({
          title: "Location found",
          description: "Map centered on your location."
        });
      },
      (error) => {
        toast({
          title: "Location error",
          description: "Could not get your current location.",
          variant: "destructive"
        });
      }
    );
  };

  return (
    <section 
      className="h-full w-full relative" 
      aria-label="Interactive earthquake map"
      role="application"
    >
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ height: '100%', width: '100%' }}
        className="z-0"
        zoomControl={false}
        whenCreated={setMap}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <ZoomControl position="bottomright" />
        
        {/* User location marker */}
        {userLocation && (
          <CircleMarker
            center={userLocation}
            radius={8}
            pathOptions={{
              color: '#3b82f6',
              weight: 3,
              opacity: 0.8,
              fillColor: '#3b82f6',
              fillOpacity: 0.6
            }}
            className="animate-pulse-seismic"
          >
            <Popup>
              <div className="text-sm font-medium">Your Location</div>
            </Popup>
          </CircleMarker>
        )}
        
        {earthquakes.map((earthquake) => {
          const markerStyle = getMarkerStyle(earthquake.mag);
          const isRecent = isRecentEarthquake(earthquake.time);
          const magnitudeLabel = getMagnitudeLabel(earthquake.mag);
          
          return (
            <CircleMarker
              key={earthquake.id}
              center={[earthquake.lat, earthquake.lng]}
              radius={markerStyle.radius}
              pathOptions={{
                color: markerStyle.color,
                weight: markerStyle.weight,
                opacity: markerStyle.opacity,
                fillColor: markerStyle.fillColor,
                fillOpacity: markerStyle.fillOpacity
              }}
              className={isRecent ? 'animate-pulse-seismic' : earthquake.mag >= 5.0 ? 'animate-pulse' : ''}
            >
              <Popup maxWidth={300}>
                <div className="p-2 min-w-[250px]">
                  {/* Header */}
                  <div className="flex items-center space-x-2 mb-3">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: markerStyle.fillColor }}
                    />
                    <span className="font-semibold text-sm">
                      M {formatMagnitude(earthquake.mag)}
                    </span>
                    <span className="text-xs bg-muted px-2 py-1 rounded">
                      {magnitudeLabel}
                    </span>
                  </div>

                  {/* Location */}
                  <div className="mb-3">
                    <div className="flex items-start space-x-2">
                      <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="font-medium text-sm text-foreground">
                          {earthquake.place}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {earthquake.lat.toFixed(3)}°, {earthquake.lng.toFixed(3)}°
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <div className="text-xs">
                        <time>
                          {formatTime(earthquake.time)}
                        </time>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-muted-foreground">Depth:</span>
                        <span className="ml-1 font-medium text-foreground">
                          {formatDepth(earthquake.depth)}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Magnitude:</span>
                        <span className="ml-1 font-medium text-foreground">
                          {formatMagnitude(earthquake.mag)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* USGS Link */}
                  {earthquake.url && (
                    <div className="pt-2 border-t border-border">
                      <a
                        href={earthquake.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center space-x-1 text-xs text-primary hover:text-primary/80"
                      >
                        <span>View on USGS</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* Empty State */}
      {earthquakes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="text-center p-8">
            <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No Earthquakes Found
            </h3>
            <p className="text-muted-foreground max-w-md">
              No earthquakes match your current filters. Try adjusting the magnitude threshold or search criteria.
            </p>
          </div>
        </div>
      )}

      {/* Map Controls */}
      <div className="absolute bottom-4 right-4 z-[1000] flex flex-col space-y-2">
        <Button
          onClick={handleLocateMe}
          variant="outline"
          size="sm"
          className="bg-card/95 backdrop-blur border-border shadow-lg"
          aria-label="Center map on your location"
        >
          <Crosshair className="w-4 h-4" />
        </Button>
      </div>

      {/* Legend Overlay - Desktop Only */}
      <div className="hidden md:block absolute bottom-4 left-4 z-[1000] bg-card/95 backdrop-blur border border-border rounded-lg p-3 shadow-lg max-w-xs">
        <h3 className="font-semibold text-sm mb-3 text-foreground">🌍 Magnitude Legend</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-earthquake-low rounded-full"></div>
              <span className="text-xs text-muted-foreground">🟢 Minor</span>
            </div>
            <span className="text-xs text-muted-foreground">{"< 3.0"}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-earthquake-medium rounded-full"></div>
              <span className="text-xs text-muted-foreground">🟠 Moderate</span>
            </div>
            <span className="text-xs text-muted-foreground">3.0 – 4.9</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-5 h-5 bg-earthquake-high rounded-full"></div>
              <span className="text-xs text-muted-foreground">🔴 Strong</span>
            </div>
            <span className="text-xs text-muted-foreground">≥ 5.0</span>
          </div>
        </div>
        <div className="mt-3 pt-2 border-t border-border">
          <div className="text-xs text-muted-foreground">
            Data: USGS • Larger circles = Higher magnitude
          </div>
        </div>
      </div>

      {/* Screen reader info */}
      <div className="sr-only" aria-live="polite">
        {earthquakes.length > 0 
          ? `Displaying ${earthquakes.length} earthquakes on the map` 
          : 'No earthquakes to display with current filters'
        }
      </div>
    </section>
  );
};

export default MapView;