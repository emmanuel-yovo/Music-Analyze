import { Clock } from "lucide-react";
import { formatTime } from "../../utils/formatTime";

interface DurationCardProps {
  duration: number;
}

export function DurationCard({ duration }: DurationCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 shadow-sm hover:border-purple-500/30 transition-colors group flex flex-col justify-between">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400 group-hover:scale-110 transition-transform">
          <Clock size={20} />
        </div>
        <h3 className="text-xs font-bold text-text-muted tracking-wider uppercase">Durée</h3>
      </div>
      
      <div>
        <div className="text-lg sm:text-2xl font-bold text-text-main truncate">
          {formatTime(duration)}
        </div>
        <div className="text-sm font-medium text-text-muted mt-1">
          {duration.toFixed(1)} secondes
        </div>
      </div>
    </div>
  );
}
