import React from "react";
import { getChordColor } from "../../utils/chordColors";

interface ChordBlockProps {
  chord: string;
  start: number;
  end: number;
  duration: number;
  isActive: boolean;
  confidence?: number;
  tempo?: number;
  onClick: (time: number) => void;
}

function formatChordDuration(startSec: number, endSec: number, tempo?: number): string {
  const durationSec = endSec - startSec;
  if (!tempo || tempo <= 0) {
    return `${durationSec.toFixed(1)}s`;
  }
  const beatDuration = 60 / tempo;
  const beats = Math.round(durationSec / beatDuration);
  
  if (beats >= 8 && beats % 4 === 0) {
    return `${beats / 4} mesures`;
  }
  return `${beats} temps`;
}

export const ChordBlock: React.FC<ChordBlockProps> = ({ chord, start, end, duration, isActive, confidence = 1, tempo, onClick }) => {
  const colors = getChordColor(chord);
  const widthPercent = ((end - start) / duration) * 100;
  const durationLabel = formatChordDuration(start, end, tempo);
  
  const opacity = 0.65 + (confidence * 0.35);

  return (
    <div 
      onClick={() => onClick(start)}
      className="absolute top-0 cursor-pointer transition-all duration-150 flex flex-col items-center justify-center flex-shrink-0 select-none overflow-hidden"
      style={{ 
        left: `${(start / duration) * 100}%`,
        width: `${widthPercent}%`,
        height: '100%',
        backgroundColor: isActive ? colors.activeBg : colors.bg,
        opacity: isActive ? 1 : opacity,
        borderRadius: '6px',
        borderRight: '1px solid rgba(0,0,0,0.2)',
        boxShadow: isActive ? `0 0 20px ${colors.activeBg}66, inset 0 0 0 2px rgba(255,255,255,0.3)` : 'none',
        transform: isActive ? 'scale(1.02)' : 'scale(1)',
        zIndex: isActive ? 10 : 1,
      }}
      title={`${chord}\nDébut : ${start.toFixed(2)}s\nFin : ${end.toFixed(2)}s\nDurée : ${(end - start).toFixed(2)}s`}
    >
      <span 
        className="font-bold truncate px-1 leading-tight"
        style={{ 
          color: colors.text, 
          fontSize: 'clamp(11px, 1.2vw, 18px)',
          textShadow: '0 1px 2px rgba(0,0,0,0.3)'
        }}
      >
        {chord}
      </span>
      <span 
        className="truncate px-1 leading-tight mt-0.5"
        style={{ 
          color: 'rgba(255,255,255,0.75)', 
          fontSize: 'clamp(8px, 0.8vw, 11px)'
        }}
      >
        {durationLabel}
      </span>
    </div>
  );
}
