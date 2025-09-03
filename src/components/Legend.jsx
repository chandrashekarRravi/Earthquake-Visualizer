import { Info } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const Legend = () => {
  const magnitudeRanges = [
    { min: 0, max: 2.9, color: 'bg-earthquake-low', size: 8, label: 'Minor', description: '< 3.0' },
    { min: 3, max: 4.9, color: 'bg-earthquake-medium', size: 12, label: 'Moderate', description: '3.0 - 4.9' },
    { min: 5, max: 10, color: 'bg-earthquake-high', size: 16, label: 'Strong', description: '≥ 5.0' }
  ];

  return (
    <div className="fixed bottom-4 right-4 z-[1000]">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="bg-card/95 backdrop-blur border-border shadow-lg"
            aria-label="Show earthquake magnitude legend"
          >
            <Info className="w-4 h-4 mr-1" />
            Legend
          </Button>
        </PopoverTrigger>
        <PopoverContent 
          side="top" 
          align="end" 
          className="w-80 bg-card/95 backdrop-blur border-border"
        >
          <Card className="p-4 bg-transparent border-0 shadow-none">
            <h3 className="font-semibold text-foreground text-sm mb-4">
              Earthquake Magnitude Scale
            </h3>
            
            {/* Magnitude Scale */}
            <div className="space-y-3 mb-4">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Magnitude & Impact
              </h4>
              {magnitudeRanges.map((range, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className={`${range.color} rounded-full border-2 border-white shadow-sm`}
                      style={{ 
                        width: `${range.size}px`, 
                        height: `${range.size}px`,
                        minWidth: `${range.size}px`
                      }}
                    />
                    <div>
                      <div className="text-sm font-medium text-foreground">
                        {range.label}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Magnitude {range.description}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Size Guide */}
            <div className="border-t border-border pt-3">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                Marker Size Guide
              </h4>
              <div className="text-xs text-muted-foreground">
                • Larger circles = Higher magnitude
                <br />
                • Recent earthquakes pulse gently
                <br />
                • Click markers for detailed info
              </div>
            </div>

            {/* Data Source */}
            <div className="border-t border-border pt-3 mt-3">
              <div className="text-xs text-muted-foreground">
                <strong>Data Source:</strong> USGS Earthquake Hazards Program
                <br />
                <strong>Update Frequency:</strong> Real-time (auto-refresh available)
              </div>
            </div>
          </Card>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default Legend;