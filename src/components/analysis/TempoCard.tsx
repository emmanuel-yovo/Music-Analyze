import { Activity } from "lucide-react";

interface TempoCardProps {
  data: {
    tempo: number;
  };
}

function getTempoMarking(bpm: number): string {
  if (bpm < 60) return "Largo";
  if (bpm < 76) return "Adagio";
  if (bpm <= 108) return "Moderato";
  if (bpm < 120) return "Allegretto";
  if (bpm < 168) return "Allegro";
  return "Presto";
}

export function TempoCard({ data }: TempoCardProps) {
  const marking = getTempoMarking(data.tempo);
  
  return (
    <div className="bg-card border border-border rounded-xl p-5 shadow-sm hover:border-white/20 transition-colors group flex flex-col justify-between">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-orange-500/10 rounded-lg text-white group-hover:scale-110 transition-transform">
          <Activity size={20} />
        </div>
        <h3 className="text-xs font-bold text-text-muted tracking-wider uppercase">Tempo</h3>
      </div>
      
      <div>
        <div className="flex items-baseline gap-2 truncate">
          <span className="text-lg sm:text-2xl font-bold text-text-main">{data.tempo}</span>
          <span className="text-xs sm:text-sm font-semibold text-text-muted">BPM</span>
        </div>
        <div className="text-sm font-medium text-white/80 mt-1 flex items-center gap-1.5">
          <span>♩</span>
          <span>{marking}</span>
        </div>
      </div>
    </div>
  );
}
