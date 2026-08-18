import { ZoomIn, ZoomOut, Maximize2, Columns } from "lucide-react";
import { cn } from "../../lib/utils";

interface WaveformZoomProps {
  zoom: number;
  onZoomChange: (zoom: number) => void;
}

export function WaveformZoom({ zoom, onZoomChange }: WaveformZoomProps) {
  const minZoom = 0;
  const maxZoom = 500;
  const step = 50;

  const handleZoomOut = () => onZoomChange(Math.max(minZoom, zoom - step));
  const handleZoomIn = () => onZoomChange(Math.min(maxZoom, zoom + step));
  const handleOverview = () => onZoomChange(0);
  const handleDetailed = () => onZoomChange(200);

  return (
    <div className="flex items-center gap-4">
      <div className="hidden sm:flex items-center gap-1 bg-surface border border-border rounded-lg p-1">
        <button 
          onClick={handleOverview}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-colors",
            zoom === 0 ? "bg-white text-black" : "text-text-muted hover:text-text-main"
          )}
        >
          <Maximize2 size={12} />
          Overview
        </button>
        <button 
          onClick={handleDetailed}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-colors",
            zoom > 0 ? "bg-white text-black" : "text-text-muted hover:text-text-main"
          )}
        >
          <Columns size={12} />
          Detailed
        </button>
      </div>
      
      <div className="flex items-center gap-2 bg-surface border border-border rounded-lg p-1">
        <button 
          onClick={handleZoomOut}
          disabled={zoom <= minZoom}
          className="p-1 text-text-muted hover:text-text-main disabled:opacity-50 transition-colors"
          aria-label="Zoom arrière"
        >
          <ZoomOut size={16} />
        </button>
        <span className="text-xs font-medium w-12 text-center text-text-main">
          {zoom === 0 ? "Auto" : `${zoom}%`}
        </span>
        <button 
          onClick={handleZoomIn}
          disabled={zoom >= maxZoom}
          className="p-1 text-text-muted hover:text-text-main disabled:opacity-50 transition-colors"
          aria-label="Zoom avant"
        >
          <ZoomIn size={16} />
        </button>
      </div>
    </div>
  );
}
