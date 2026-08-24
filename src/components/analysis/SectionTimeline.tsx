import React, { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { cn } from "../../lib/utils";

interface SectionData {
  name: string;
  start: number;
  end: number;
}

interface SectionTimelineProps {
  sections: SectionData[];
  currentTime: number;
  duration: number;
  ws: WaveSurfer | null;
  onSeek: (time: number) => void;
}

export function SectionTimeline({ sections, currentTime, duration, ws, onSeek }: SectionTimelineProps) {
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

  if (!duration || !sections || sections.length === 0) return null;

  return (
    <div className="w-full mt-4 mb-2">
      <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">Sections</div>
      <div 
        ref={containerRef} 
        className="w-full overflow-hidden h-8 border-x border-border/50 rounded-sm"
      >
        <div ref={contentRef} className="relative h-full">
          {sections.map((section, i) => {
            const widthPercent = ((section.end - section.start) / duration) * 100;
            const isActive = currentTime >= section.start && currentTime < section.end;
            
            // Generate a deterministic color based on the section name
            const hue = (section.name.charCodeAt(section.name.length - 1) * 45) % 360;
            
            // Shorten name if it's a generic "Section X"
            const shortName = section.name.startsWith('Section ') 
              ? section.name.replace('Section ', '') 
              : section.name.charAt(0).toUpperCase();

            return (
              <div
                key={`${section.name}-${i}`}
                onClick={() => onSeek(section.start)}
                className={cn(
                  "@container h-full border-r border-y first:border-l border-border/40 cursor-pointer transition-all duration-200 flex flex-col items-center justify-center select-none overflow-hidden absolute top-0 hover:brightness-125"
                )}
                style={{ 
                  left: `${(section.start / duration) * 100}%`,
                  width: `${widthPercent}%`,
                  backgroundColor: isActive ? `hsla(${hue}, 70%, 50%, 0.3)` : `hsla(${hue}, 40%, 30%, 0.1)`,
                  borderColor: isActive ? `hsla(${hue}, 70%, 60%, 0.8)` : `hsla(${hue}, 40%, 40%, 0.3)`
                }}
                title={`${section.name}\nDébut : ${section.start.toFixed(2)}s\nFin : ${section.end.toFixed(2)}s`}
              >
                <span className={cn(
                  "font-bold px-1 sm:px-2 text-xs truncate w-full text-center",
                  isActive ? "text-white scale-105" : "text-text-muted"
                )}>
                  <span className="hidden @[60px]:inline">{section.name}</span>
                  <span className="inline @[60px]:hidden">[{shortName}]</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
