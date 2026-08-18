import { Volume2, VolumeX } from "lucide-react";

interface VolumeControlProps {
  volume: number;
  isMuted: boolean;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
}

export function VolumeControl({ volume, isMuted, onVolumeChange, onToggleMute }: VolumeControlProps) {
  return (
    <div className="flex items-center gap-2">
      <button 
        onClick={onToggleMute}
        className="text-text-muted hover:text-text-main transition-colors p-1"
        aria-label={isMuted ? "Activer le son" : "Couper le son"}
      >
        {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={isMuted ? 0 : volume}
        onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
        className="hidden sm:block w-20 h-1.5 bg-surface border border-border rounded-lg appearance-none cursor-pointer accent-accent"
        aria-label="Volume"
      />
    </div>
  );
}
