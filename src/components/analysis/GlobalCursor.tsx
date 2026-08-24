import { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';

interface GlobalCursorProps {
  currentTime: number;
  duration: number;
  ws: WaveSurfer | null;
}

export function GlobalCursor({ currentTime, duration, ws }: GlobalCursorProps) {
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
  const leftPercent = (currentTime / duration) * 100;

  return (
    <div 
      ref={containerRef}
      className="absolute top-4 bottom-6 left-4 right-4 sm:top-6 sm:bottom-6 sm:left-6 sm:right-6 pointer-events-none overflow-hidden z-50"
    >
      <div ref={contentRef} className="relative h-full">
        <div 
          className="absolute top-0 bottom-0 w-[2px] bg-red-500 shadow-[0_0_10px_rgba(239,68,68,1)] z-50 transition-transform duration-75 ease-linear"
          style={{ 
            left: `${leftPercent}%`, 
            transform: 'translateX(-50%)' 
          }}
        />
      </div>
    </div>
  );
}
