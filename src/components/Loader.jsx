import { Activity } from 'lucide-react';

const Loader = ({ message = 'Loading earthquake data...' }) => {
  return (
    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-[1000] flex items-center justify-center">
      <div className="bg-card border border-border rounded-lg p-6 shadow-seismic max-w-sm mx-4">
        <div className="flex flex-col items-center space-y-4">
          <div className="p-3 bg-primary/20 rounded-full">
            <Activity className="w-8 h-8 text-primary animate-pulse-seismic" />
          </div>
          <div className="text-center">
            <h3 className="font-semibold text-foreground mb-1">
              Fetching Seismic Data
            </h3>
            <p className="text-sm text-muted-foreground">
              {message}
            </p>
          </div>
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Loader;