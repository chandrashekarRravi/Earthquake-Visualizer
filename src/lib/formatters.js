// Utility functions for formatting earthquake data

export const formatMagnitude = (magnitude) => {
  if (magnitude === null || magnitude === undefined) return 'N/A';
  return magnitude.toFixed(1);
};

export const formatDepth = (depth) => {
  if (depth === null || depth === undefined) return 'N/A';
  return `${Math.round(depth)} km`;
};

export const formatTime = (timestamp) => {
  if (!timestamp) return 'N/A';
  
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  });
};

export const getRelativeTime = (timestamp) => {
  if (!timestamp) return 'N/A';
  
  const now = new Date();
  const earthquakeTime = new Date(timestamp);
  const diffInMinutes = Math.floor((now - earthquakeTime) / 1000 / 60);
  
  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays}d ago`;
};