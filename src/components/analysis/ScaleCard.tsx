import { ListMusic } from "lucide-react";
import { cn } from "../../lib/utils";

interface ScaleCardProps {
  data: {
    scale: string[];
  };
}

export function ScaleCard({ data }: ScaleCardProps) {
  const tonic = data.scale[0];

  return (
    <div className="bg-card border border-border rounded-xl p-5 shadow-sm hover:border-blue-500/30 transition-colors group flex flex-col">
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 group-hover:scale-110 transition-transform">
          <ListMusic size={20} />
        </div>
        <h3 className="text-xs font-bold text-text-muted tracking-wider uppercase">Gamme</h3>
      </div>
      
      <div className="flex-1 flex items-center">
        <div className="flex flex-wrap gap-1.5 mt-1">
          {data.scale.map((note, index) => {
            const isTonic = index === 0;
            return (
              <span
                key={`${note}-${index}`}
                className={cn(
                  "px-2.5 py-1 text-sm font-semibold rounded-md flex items-center justify-center min-w-[32px]",
                  isTonic 
                    ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" 
                    : "bg-surface text-text-main border border-border"
                )}
              >
                {note}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
