import { Activity, Globe, Zap } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

const Header = () => {
  return (
    <header className="bg-gradient-seismic border-b border-border px-4 py-2 shadow-seismic" role="banner">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Zap className="w-5 h-5 text-primary animate-pulse-seismic" aria-hidden="true" />
            <div>
              <h1 className="text-lg font-bold text-foreground">
                Earthquake Visualizer
              </h1>
              <p className="text-xs text-muted-foreground">
                Real-time seismic monitoring
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex items-center space-x-2 text-muted-foreground" aria-label="Data source information">
            <Globe className="w-4 h-4" />
            <span className="text-sm">USGS Live Data</span>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};

export default Header;