import React, { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { ChordBlock } from './ChordBlock';
import { getActiveChord, ChordData } from '../../utils/getActiveChord';

interface ChordTimelineProps {
  chords: ChordData[];
  currentTime: number;
  duration: number;
  ws: WaveSurfer | null;
  onSeek: (time: number) => void;
}

export function ChordTimeline({ chords, currentTime, duration, ws, onSeek }: ChordTimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  
  const activeChord = getActiveChord(chords, currentTime);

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

    // Lier les évènements de WaveSurfer au conteneur local
    wrapper.addEventListener('scroll', syncScroll);
    ws.on('scroll', syncScroll);
    ws.on('audioprocess', syncScroll);
    ws.on('zoom', syncWidth);
    ws.on('redraw', syncWidth);
    
    // Initialisation
    syncWidth();
    syncScroll();

    return () => {
      wrapper.removeEventListener('scroll', syncScroll);
      ws.un('scroll', syncScroll);
      ws.un('audioprocess', syncScroll);
      ws.un('zoom', syncWidth);
      ws.un('redraw', syncWidth);
    };
  }, [ws]);

  if (!duration) return null;

  if (chords.length === 0) {
    return (
      <div className="w-full mt-2">
        <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">Accords</div>
        <div className="w-full h-10 border border-dashed border-border/50 rounded-sm flex items-center justify-center text-sm text-text-muted bg-surface/30">
          Aucun accord fiable n'a été détecté.
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mt-2">
      <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">Accords</div>
      <div 
        ref={containerRef} 
        className="w-full overflow-hidden h-10 border-x border-border/50 rounded-sm"
      >
        <div ref={contentRef} className="relative h-full">
          {chords.map((chord, i) => (
            <ChordBlock
              key={`${chord.chord}-${chord.start}-${i}`}
              chord={chord.chord}
              start={chord.start}
              end={chord.end}
              duration={duration}
              isActive={activeChord === chord}
              confidence={chord.confidence}
              onClick={onSeek}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
