import { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { cn } from '../../lib/utils';

interface MeasureData {
  number: number;
  start: number;
  end: number;
}

interface MeasureTimelineProps {
  measures: MeasureData[];
  currentTime: number;
  duration: number;
  ws: WaveSurfer | null;
}

export function MeasureTimeline({ measures, currentTime, duration, ws }: MeasureTimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ws || !containerRef.current || !contentRef.current) return;
    
    const wrapper = ws.getWrapper();
    
    const syncScroll = () => {
      if (containerRef.current) {
        containerRef.current.scrollLeft = wrapper.scrollLeft;
      }
    };
    
    const syncWidth = () => {
      if (contentRef.current) {
        contentRef.current.style.width = `${wrapper.scrollWidth}px`;
      }
    };

    wrapper.addEventListener('scroll', syncScroll);
    ws.on('scroll', syncScroll);
    ws.on('audioprocess', syncScroll);
    ws.on('zoom', syncWidth);
    ws.on('redraw', syncWidth);
    ws.on('ready', syncWidth);
    
    const resizeObserver = new ResizeObserver(() => { syncWidth(); syncScroll(); });
    resizeObserver.observe(wrapper);
    
    syncWidth();
    syncScroll();
    const timer = setTimeout(() => { syncWidth(); syncScroll(); }, 300);

    return () => {
      wrapper.removeEventListener('scroll', syncScroll);
      ws.un('scroll', syncScroll);
      ws.un('audioprocess', syncScroll);
      ws.un('zoom', syncWidth);
      ws.un('redraw', syncWidth);
      ws.un('ready', syncWidth);
      resizeObserver.disconnect();
      clearTimeout(timer);
    };
  }, [ws]);

  if (!duration) return null;

  if (measures.length === 0) {
    return (
      <div className="w-full mt-2">
        <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">Mesures</div>
        <div className="w-full h-8 border border-dashed border-border/50 rounded-sm flex items-center justify-center text-xs text-text-muted bg-surface/30">
          Les mesures n'ont pas pu être détectées.
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mt-2">
      <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">Mesures</div>
      <div 
        ref={containerRef} 
        className="w-full overflow-hidden h-8 mt-1 border border-border/50 rounded-sm"
      >
        <div ref={contentRef} className="relative h-full">
          {measures.map((measure) => {
          const isActive = currentTime >= measure.start && currentTime < measure.end;
          const widthPercent = ((measure.end - measure.start) / duration) * 100;
          
            return (
              <div
                key={`M${measure.number}-${measure.start}`}
                className={cn(
                  "@container h-full border-r border-border/40 transition-colors flex items-center justify-center select-none absolute top-0",
                  isActive ? "bg-pink-400/20" : "bg-transparent hover:bg-white/5",
                  // if it's not a multiple of 4 (or 1), we might overflow, but we'll use a wrapper for the text
                  "overflow-visible" 
                )}
                style={{ 
                  left: `${(measure.start / duration) * 100}%`,
                  width: `${widthPercent}%` 
                }}
                onClick={() => ws?.setTime(measure.start)}
                title={`Mesure ${measure.number}\nDébut : ${measure.start.toFixed(2)}s`}
              >
                <span className={cn(
                  "text-[10px] font-bold transition-colors",
                  isActive ? "text-pink-400 scale-110 z-10" : "text-text-muted",
                  // Always show measure 1, or multiples of 4 if block is too small
                  (measure.number === 1 || measure.number % 4 === 1) ? "block" : "hidden @[24px]:block"
                )}>
                  {measure.number}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
