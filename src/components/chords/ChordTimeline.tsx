import React, { useEffect, useRef, useMemo } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { ChordBlock } from './ChordBlock';
import { getActiveChord, ChordData } from '../../utils/getActiveChord';
import { quantizeChordsToBeats } from '../../utils/quantizeChords';

interface ChordTimelineProps {
  chords: ChordData[];
  currentTime: number;
  duration: number;
  ws: WaveSurfer | null;
  onSeek: (time: number) => void;
  tempo?: number;
  beats?: number[];
}

export function ChordTimeline({ chords, currentTime, duration, ws, onSeek, tempo, beats }: ChordTimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  
  // Quantize chords to beat grid when beats are available
  const quantizedChords = useMemo(() => {
    if (beats && beats.length > 0) {
      return quantizeChordsToBeats(chords, beats);
    }
    return chords;
  }, [chords, beats]);

  const activeChord = getActiveChord(quantizedChords, currentTime);

  useEffect(() => {
    if (!ws || !containerRef.current || !contentRef.current) return;
    const wrapper = ws.getWrapper();
    const container = containerRef.current;
    const content = contentRef.current;
    
    const syncScroll = () => { 
      if (container) {
        container.scrollLeft = wrapper.scrollLeft; 
      }
    };
    
    const syncWidth = () => { 
      if (content && wrapper.scrollWidth > 0) {
        content.style.width = `${wrapper.scrollWidth}px`; 
      }
    };

    // Listen to ALL relevant events
    wrapper.addEventListener('scroll', syncScroll);
    ws.on('scroll', syncScroll);
    ws.on('audioprocess', syncScroll);
    ws.on('zoom', syncWidth);
    ws.on('redraw', syncWidth);
    ws.on('ready', syncWidth);
    
    // Use ResizeObserver on wrapper to catch any size changes
    const resizeObserver = new ResizeObserver(() => {
      syncWidth();
      syncScroll();
    });
    resizeObserver.observe(wrapper);
    
    // Initial sync + delayed retry to catch late renders
    syncWidth();
    syncScroll();
    const timer = setTimeout(() => {
      syncWidth();
      syncScroll();
    }, 300);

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

  if (quantizedChords.length === 0) {
    return (
      <div className="w-full mt-3">
        <div className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
          Accords
          <span className="text-[9px] font-normal text-text-muted/60">ⓘ</span>
        </div>
        <div className="w-full h-20 border border-dashed border-border/50 rounded-lg flex items-center justify-center text-sm text-text-muted bg-surface/30">
          Aucun accord fiable n'a été détecté.
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mt-3">
      <div className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
        Accords
        <span className="text-[9px] font-normal text-text-muted/60">ⓘ</span>
      </div>
      <div 
        ref={containerRef} 
        className="w-full overflow-hidden rounded-lg"
        style={{ height: '80px' }}
      >
        <div ref={contentRef} className="relative h-full" style={{ minWidth: '100%' }}>
          {quantizedChords.map((chord, i) => (
            <ChordBlock
              key={`${chord.chord}-${chord.start}-${i}`}
              chord={chord.chord}
              start={chord.start}
              end={chord.end}
              duration={duration}
              isActive={activeChord === chord}
              confidence={chord.confidence}
              tempo={tempo}
              onClick={onSeek}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
