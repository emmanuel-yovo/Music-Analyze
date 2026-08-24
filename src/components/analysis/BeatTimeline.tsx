import { useEffect, useRef, useMemo } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { cn } from '../../lib/utils';

interface BeatTimelineProps {
  beats: number[];
  downbeats?: number[];
  currentTime: number;
  duration: number;
  ws: WaveSurfer | null;
}

export function BeatTimeline({ beats, downbeats = [], currentTime, duration, ws }: BeatTimelineProps) {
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

  const activeIndex = useMemo(() => {
    let low = 0, high = beats.length - 1;
    while (low <= high) {
      let mid = Math.floor((low + high) / 2);
      if (beats[mid] <= currentTime) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return high >= 0 ? high : 0;
  }, [beats, currentTime]);

  if (!duration) return null;

  if (beats.length === 0) {
    return (
      <div className="w-full mt-2">
        <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">Beats</div>
        <div className="w-full h-8 border border-dashed border-border/50 rounded-sm flex items-center justify-center text-xs text-text-muted bg-surface/30">
          Les beats n'ont pas pu être détectés.
        </div>
      </div>
    );
  }

  // Set to O(1) lookups for downbeats
  const downbeatsSet = useMemo(() => new Set(downbeats), [downbeats]);

  return (
    <div className="w-full mt-2">
      <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">Beats</div>
      <div 
        ref={containerRef} 
        className="w-full overflow-hidden h-6 mt-1 pointer-events-none select-none border-t border-border/50"
      >
        <div ref={contentRef} className="relative h-full">
          {beats.map((beat, i) => {
          const isStrong = downbeatsSet.has(beat);
          const isActive = i === activeIndex;
          
          return (
            <div
              key={i}
              className={cn(
                "absolute top-1/2 -translate-y-1/2 rounded-full transition-all duration-75",
                isStrong ? "w-1.5 h-1.5 bg-text-muted" : "w-1 h-1 bg-text-muted/40",
                isActive && (isStrong 
                  ? "bg-cyan-400 w-2.5 h-2.5 shadow-[0_0_8px_rgba(34,211,238,0.8)] z-10" 
                  : "bg-cyan-400/80 w-2 h-2 z-10"
                )
              )}
              style={{ left: `${(beat / duration) * 100}%` }}
            />
          );
        })}
        </div>
      </div>
    </div>
  );
}
