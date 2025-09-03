// Utility functions for map styling and earthquake classification

export const getMagnitudeColor = (magnitude) => {
  if (magnitude < 3.0) return '#10b981'; // green
  if (magnitude < 5.0) return '#f59e0b'; // orange
  return '#ef4444'; // red
};

export const getMagnitudeClass = (magnitude) => {
  if (magnitude < 3.0) return 'earthquake-low';
  if (magnitude < 5.0) return 'earthquake-medium';
  return 'earthquake-high';
};

export const getMarkerRadius = (magnitude) => {
  return Math.max(4, magnitude * 4);
};

export const getMarkerStyle = (magnitude) => {
  const radius = getMarkerRadius(magnitude);
  const color = getMagnitudeColor(magnitude);
  
  return {
    radius,
    color: '#fff',
    weight: 2,
    opacity: 0.8,
    fillColor: color,
    fillOpacity: 0.7
  };
};

export const isRecentEarthquake = (timestamp, thresholdMinutes = 60) => {
  if (!timestamp) return false;
  
  const now = new Date();
  const earthquakeTime = new Date(timestamp);
  const diffInMinutes = (now - earthquakeTime) / 1000 / 60;
  
  return diffInMinutes <= thresholdMinutes;
};

export const getMagnitudeLabel = (magnitude) => {
  if (magnitude < 2.0) return 'Minor';
  if (magnitude < 3.0) return 'Light';
  if (magnitude < 4.0) return 'Moderate';
  if (magnitude < 5.0) return 'Strong';
  if (magnitude < 6.0) return 'Major';
  if (magnitude < 7.0) return 'Great';
  return 'Extreme';
};