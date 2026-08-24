import { ZoomIn, ZoomOut, Maximize2, Columns } from "lucide-react";
import { cn } from "../../lib/utils";

interface WaveformZoomProps {
  zoom: number;
  onZoomChange: (zoom: number) => void;
}

export function WaveformZoom({ zoom, onZoomChange }: WaveformZoomProps) {
  // Use a predefined scale of pixelsPerSecond values
  const zoomLevels = [25, 50, 100, 200];
  
  const handleZoomOut = () => {
    const currentIndex = zoomLevels.indexOf(zoom);
    if (currentIndex > 0) {
      onZoomChange(zoomLevels[currentIndex - 1]);
    }
  };

  const handleZoomIn = () => {
    const currentIndex = zoomLevels.indexOf(zoom);
    if (currentIndex < zoomLevels.length - 1) {
      onZoomChange(zoomLevels[currentIndex + 1]);
    }
  };

  const handleOverview = () => onZoomChange(25);
  const handleDetailed = () => onZoomChange(100);

  return (
    <div className="flex items-center gap-4">
      <div className="hidden sm:flex items-center gap-1 bg-surface border border-border rounded-lg p-1">
        <button 
          onClick={handleOverview}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-colors",
            zoom === 25 ? "bg-white text-black" : "text-text-muted hover:text-text-main"
          )}
        >
          <Maximize2 size={12} />
          Overview (25)
        </button>
        <button 
          onClick={handleDetailed}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-colors",
            zoom >= 100 ? "bg-white text-black" : "text-text-muted hover:text-text-main"
          )}
        >
          <Columns size={12} />
          Detailed (100)
        </button>
      </div>
      
      <div className="flex items-center gap-2 bg-surface border border-border rounded-lg p-1">
        <button 
          onClick={handleZoomOut}
          disabled={zoom <= zoomLevels[0]}
          className="p-1 text-text-muted hover:text-text-main disabled:opacity-50 transition-colors"
          aria-label="Zoom arrière"
        >
          <ZoomOut size={16} />
        </button>
        <span className="text-xs font-medium w-12 text-center text-text-main">
          {zoom} px/s
        </span>
        <button 
          onClick={handleZoomIn}
          disabled={zoom >= zoomLevels[zoomLevels.length - 1]}
          className="p-1 text-text-muted hover:text-text-main disabled:opacity-50 transition-colors"
          aria-label="Zoom avant"
        >
          <ZoomIn size={16} />
        </button>
      </div>
    </div>
  );
}
