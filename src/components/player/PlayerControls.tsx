import { Play, Pause, SkipBack, SkipForward, Repeat } from "lucide-react";
import { VolumeControl } from "./VolumeControl";
import { PlaybackSpeed } from "./PlaybackSpeed";
import { formatTime } from "../../utils/formatTime";
import { cn } from "../../lib/utils";

interface PlayerControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  speed: number;
  isLooping: boolean;
  onPlayPause: () => void;
  onSkipBack?: () => void;
  onSkipForward?: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onSpeedChange: (speed: number) => void;
  onToggleLoop: () => void;
}

export function PlayerControls({
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  speed,
  isLooping,
  onPlayPause,
  onSkipBack,
  onSkipForward,
  onVolumeChange,
  onToggleMute,
  onSpeedChange,
  onToggleLoop,
}: PlayerControlsProps) {
  return (
    <div className="h-20 border-t border-border bg-background flex items-center justify-between px-4 md:px-6 shrink-0 relative z-50">
      <div className="flex items-center gap-4 md:gap-6 w-auto md:w-1/3 shrink-0">
        <div className="flex items-center gap-2 md:gap-4">
          <button 
            onClick={onSkipBack}
            className="text-text-muted hover:text-text-main transition-colors hidden sm:block active:scale-95"
            aria-label="-5 secondes"
          >
            <SkipBack size={20} fill="currentColor" />
          </button>
          <button 
            onClick={onPlayPause}
            className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-accent text-black rounded-full hover:bg-accent/90 transition-transform hover:scale-105 active:scale-95 shrink-0"
            aria-label={isPlaying ? "Pause" : "Lecture"}
          >
            {isPlaying ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" className="ml-1" />}
          </button>
          <button 
            onClick={onSkipForward}
            className="text-text-muted hover:text-text-main transition-colors hidden sm:block active:scale-95"
            aria-label="+5 secondes"
          >
            <SkipForward size={20} fill="currentColor" />
          </button>
        </div>
        
        <button 
          onClick={onToggleLoop}
          className={cn(
            "transition-colors",
            isLooping ? "text-accent" : "text-text-muted hover:text-text-main"
          )}
          aria-label="Boucle"
        >
          <Repeat size={18} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center max-w-2xl px-4 hidden md:flex">
        <div className="w-full flex items-center gap-3 text-xs font-medium text-text-muted">
          <span className="w-12 text-right">{formatTime(currentTime)}</span>
          <div className="flex-1 h-1.5 bg-surface rounded-full overflow-hidden relative border border-border">
            <div 
              className="absolute top-0 left-0 h-full bg-accent rounded-full"
              style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
            />
          </div>
          <span className="w-12">{formatTime(duration)}</span>
        </div>
      </div>

      <div className="flex items-center justify-end gap-4 md:gap-6 w-auto md:w-1/3 shrink-0">
        <VolumeControl 
          volume={volume}
          isMuted={isMuted}
          onVolumeChange={onVolumeChange}
          onToggleMute={onToggleMute}
        />
        <PlaybackSpeed speed={speed} onSpeedChange={onSpeedChange} />
      </div>
    </div>
  );
}
