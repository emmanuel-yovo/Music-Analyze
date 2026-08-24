import React from "react";
import { cn } from "../../lib/utils";
import { getChordTheme } from "../../utils/chordColors";

interface ChordBlockProps {
  chord: string;
  start: number;
  end: number;
  duration: number;
  isActive: boolean;
  confidence?: number;
  onClick: (time: number) => void;
}

export const ChordBlock: React.FC<ChordBlockProps> = ({ chord, start, end, duration, isActive, confidence = 1, onClick }) => {
  const theme = getChordTheme(chord);
  const widthPercent = ((end - start) / duration) * 100;
  
  // Calculate opacity based on confidence, minimum 0.5
  const opacity = 0.5 + (confidence * 0.5);
  const confidencePercent = Math.round(confidence * 100);

  return (
    <div 
      onClick={() => onClick(start)}
      className={cn(
        "h-full border-r border-y first:border-l cursor-pointer transition-all duration-200 flex flex-col items-center justify-center flex-shrink-0 relative group select-none absolute top-0 overflow-hidden",
        isActive ? theme.active : theme.base,
        isActive ? "z-10" : "z-0 hover:brightness-125"
      )}
      style={{ 
        left: `${(start / duration) * 100}%`,
        width: `${widthPercent}%`,
        opacity: isActive ? 1 : opacity 
      }}
      title={`${chord}\nDébut : ${start.toFixed(2)}s\nFin : ${end.toFixed(2)}s\nDurée : ${(end - start).toFixed(2)}s\nConfiance : ${confidencePercent}%`}
    >
      <span className={cn(
        "font-bold truncate px-1 transition-all duration-200 text-xs sm:text-sm",
        isActive ? "scale-110" : "scale-100"
      )}>
        {chord}
      </span>
      {widthPercent > 2 && confidence < 0.8 && (
        <span className="text-[8px] opacity-70 truncate font-medium mt-0.5 hidden sm:block">
          {confidencePercent}%
        </span>
      )}
    </div>
  );
}
