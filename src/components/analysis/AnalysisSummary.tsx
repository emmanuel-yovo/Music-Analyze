import { Music, Clock, Activity, BarChart, Layers, ListMusic } from "lucide-react";
import { formatTime } from "../../utils/formatTime";

interface AnalysisSummaryProps {
  data: any;
  duration: number;
}

export function AnalysisSummary({ data, duration }: AnalysisSummaryProps) {
  if (!data) return null;

  const keyName = data.key || 'Inconnue';
  const scale = data.scale || '';
  const tempo = data.tempo ? Math.round(data.tempo) : '--';
  const timeSignature = data.time_signature || '4/4';
  
  const numChords = data.chords?.length || 0;
  const numSections = data.sections?.length || 0;
  const numBeats = data.beats?.length || 0;

  return (
    <div className="bg-card border border-border rounded-xl shadow-sm mb-4 overflow-hidden">
      <div className="px-6 py-4 border-b border-border bg-surface/50">
        <h3 className="text-sm font-bold text-text-main flex items-center gap-2">
          <Activity size={16} className="text-accent" />
          RÉSUMÉ DE L'ANALYSE
        </h3>
      </div>
      
      <div className="p-4 sm:p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="flex flex-col">
            <span className="text-xs text-text-muted font-medium mb-1 flex items-center gap-1.5"><Music size={14}/> Tonalité</span>
            <span className="text-lg font-bold text-white capitalize">{keyName} {scale}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-text-muted font-medium mb-1 flex items-center gap-1.5"><Activity size={14}/> Tempo</span>
            <span className="text-lg font-bold text-white">{tempo} <span className="text-sm font-normal text-text-muted">BPM</span></span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-text-muted font-medium mb-1 flex items-center gap-1.5"><BarChart size={14}/> Mesure</span>
            <span className="text-lg font-bold text-white">{timeSignature}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-text-muted font-medium mb-1 flex items-center gap-1.5"><ListMusic size={14}/> Accords</span>
            <span className="text-lg font-bold text-white">{numChords}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-border/50">
          <div className="flex flex-col">
            <span className="text-xs text-text-muted font-medium mb-1 flex items-center gap-1.5"><Clock size={14}/> Durée</span>
            <span className="text-base font-bold text-white">{formatTime(duration)}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-text-muted font-medium mb-1 flex items-center gap-1.5"><Layers size={14}/> Sections</span>
            <span className="text-base font-bold text-white">{numSections}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-text-muted font-medium mb-1 flex items-center gap-1.5"><Activity size={14}/> Beats</span>
            <span className="text-base font-bold text-white">{numBeats}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
