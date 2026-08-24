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
        <div ref={contentRef} className="relative h-full">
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
