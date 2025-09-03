import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import MapView from '../../components/MapView';
import { mockTransformedEarthquakes } from '../mocks/earthquakeData';

// Mock react-leaflet components
vi.mock('react-leaflet', () => ({
  MapContainer: ({ children, ...props }) => (
    <div data-testid="map-container" {...props}>
      {children}
    </div>
  ),
  TileLayer: (props) => <div data-testid="tile-layer" {...props} />,
  CircleMarker: ({ children, ...props }) => (
    <div data-testid="circle-marker" data-lat={props.center[0]} data-lng={props.center[1]}>
      {children}
    </div>
  ),
  Popup: ({ children }) => <div data-testid="popup">{children}</div>,
}));

// Mock Leaflet CSS import
vi.mock('leaflet/dist/leaflet.css', () => ({}));

describe('MapView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders map container with default props', () => {
    render(<MapView earthquakes={[]} />);
    
    const mapContainer = screen.getByTestId('map-container');
    expect(mapContainer).toBeInTheDocument();
    
    const tileLayer = screen.getByTestId('tile-layer');
    expect(tileLayer).toBeInTheDocument();
  });

  it('displays empty state when no earthquakes provided', () => {
    render(<MapView earthquakes={[]} />);
    
    expect(screen.getByText('No Earthquakes Found')).toBeInTheDocument();
    expect(screen.getByText(/No earthquakes match your current filters/)).toBeInTheDocument();
  });

  it('renders earthquake markers for provided data', () => {
    render(<MapView earthquakes={mockTransformedEarthquakes} />);
    
    const markers = screen.getAllByTestId('circle-marker');
    expect(markers).toHaveLength(3);
    
    // Check that markers are positioned correctly
    expect(markers[0]).toHaveAttribute('data-lat', '35.6833');
    expect(markers[0]).toHaveAttribute('data-lng', '-117.4695');
  });

  it('displays earthquake information in popups', () => {
    render(<MapView earthquakes={mockTransformedEarthquakes} />);
    
    const popups = screen.getAllByTestId('popup');
    expect(popups).toHaveLength(3);
    
    // Check that earthquake details are displayed
    expect(screen.getByText('15km NE of Ridgecrest, California')).toBeInTheDocument();
    expect(screen.getByText('3km SE of Volcano, Hawaii')).toBeInTheDocument();
    expect(screen.getByText('150km ESE of Tadine, New Caledonia')).toBeInTheDocument();
  });

  it('shows formatted magnitude values', () => {
    render(<MapView earthquakes={mockTransformedEarthquakes} />);
    
    expect(screen.getByText('M 4.5')).toBeInTheDocument();
    expect(screen.getByText('M 2.1')).toBeInTheDocument();
    expect(screen.getByText('M 6.2')).toBeInTheDocument();
  });

  it('displays earthquake severity labels', () => {
    render(<MapView earthquakes={mockTransformedEarthquakes} />);
    
    expect(screen.getByText('Strong')).toBeInTheDocument(); // For 4.5 magnitude
    expect(screen.getByText('Light')).toBeInTheDocument(); // For 2.1 magnitude
    expect(screen.getByText('Major')).toBeInTheDocument(); // For 6.2 magnitude
  });

  it('shows formatted coordinates', () => {
    render(<MapView earthquakes={mockTransformedEarthquakes} />);
    
    expect(screen.getByText('35.683°, -117.470°')).toBeInTheDocument();
    expect(screen.getByText('19.417°, -155.217°')).toBeInTheDocument();
    expect(screen.getByText('-21.890°, 169.082°')).toBeInTheDocument();
  });

  it('displays depth information', () => {
    render(<MapView earthquakes={mockTransformedEarthquakes} />);
    
    expect(screen.getByText('8 km')).toBeInTheDocument();
    expect(screen.getByText('33 km')).toBeInTheDocument();
    expect(screen.getByText('10 km')).toBeInTheDocument();
  });

  it('includes USGS links when available', () => {
    render(<MapView earthquakes={mockTransformedEarthquakes} />);
    
    const usgsLinks = screen.getAllByText('View on USGS');
    expect(usgsLinks).toHaveLength(3);
    
    expect(usgsLinks[0].closest('a')).toHaveAttribute(
      'href',
      'https://earthquake.usgs.gov/earthquakes/eventpage/ci40317247'
    );
  });

  it('handles earthquakes without optional properties', () => {
    const incompleteEarthquake = [{
      id: 'test123',
      mag: null,
      place: 'Unknown location',
      time: null,
      url: null,
      lat: 0,
      lng: 0,
      depth: null,
    }];

    render(<MapView earthquakes={incompleteEarthquake} />);
    
    expect(screen.getByText('M N/A')).toBeInTheDocument();
    expect(screen.getByText('Unknown location')).toBeInTheDocument();
    expect(screen.getByText('N/A km')).toBeInTheDocument();
  });
});