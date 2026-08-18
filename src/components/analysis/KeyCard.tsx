import { Music, ChevronDown } from "lucide-react";
import { useState } from "react";
import { cn } from "../../lib/utils";

interface KeyCardProps {
  data: {
    key: string;
    confidence: number;
    key_candidates?: { key: string; score: number }[];
  };
}

export function KeyCard({ data }: KeyCardProps) {
  const [showCandidates, setShowCandidates] = useState(false);
  const confidencePercent = Math.round((data.confidence || 0) * 100);
  
  const getConfidenceLabel = (conf: number) => {
    if (conf < 0.5) return "Confiance faible";
    if (conf >= 0.8) return "Bonne confiance";
    return "Confiance moyenne";
  };
  
  const isKeyUnknown = !data.key || data.key.toLowerCase() === "unknown";

  return (
    <div className="bg-card border border-border rounded-xl p-5 shadow-sm hover:border-white/20 transition-colors group flex flex-col justify-between relative">
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 bg-white/10 rounded-lg text-white group-hover:scale-110 transition-transform">
          <Music size={20} />
        </div>
        <h3 className="text-xs font-bold text-text-muted tracking-wider uppercase">Tonalité</h3>
      </div>
      
      <div className="mb-4">
        <div className="text-lg sm:text-2xl font-bold text-text-main truncate">
          {isKeyUnknown ? "Indéterminée" : data.key}
        </div>
      </div>
      
      {!isKeyUnknown && (
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs text-text-muted font-medium">
            <span>{getConfidenceLabel(data.confidence)}</span>
            <span className="text-white">{confidencePercent}%</span>
          </div>
          <div className="h-1.5 w-full bg-surface rounded-full overflow-hidden mb-2">
            <div 
              className="h-full bg-white rounded-full transition-all duration-500"
              style={{ width: `${confidencePercent}%` }}
            />
          </div>
          
          {data.key_candidates && data.key_candidates.length > 1 && (
            <div className="pt-2 border-t border-border/50">
              <button 
                onClick={() => setShowCandidates(!showCandidates)}
                className="flex items-center justify-between w-full text-[10px] text-text-muted hover:text-white transition-colors uppercase tracking-wider font-bold"
              >
                <span>Autres possibles</span>
                <ChevronDown size={12} className={cn("transition-transform duration-200", showCandidates && "rotate-180")} />
              </button>
              
              {showCandidates && (
                <div className="mt-2 space-y-1.5 animate-in fade-in slide-in-from-top-1">
                  {data.key_candidates.slice(1, 3).map((candidate, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <span className="text-text-main font-medium">{candidate.key}</span>
                      <span className="text-text-muted">{Math.round(candidate.score * 100)}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
