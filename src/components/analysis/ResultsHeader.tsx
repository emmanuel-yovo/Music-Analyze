import { Download, FileAudio, Music, FileJson, FileText, Check } from "lucide-react";
import { useState } from "react";
import { formatTime } from "../../utils/formatTime";

interface ResultsHeaderProps {
  fileName: string;
  data: any;
  onNewFile: () => void;
}

export function ResultsHeader({ fileName, data, onNewFile }: ResultsHeaderProps) {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}_analysis.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const handleExportCSV = () => {
    if (!data?.chords) return;
    const header = "start,end,chord,confidence\n";
    const csvContent = data.chords.map((c: any) => `${c.start},${c.end},${c.chord},${c.confidence}`).join("\n");
    const dataBlob = new Blob([header + csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(dataBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}_chords.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const handleCopyJSON = () => {
    const dataStr = JSON.stringify(data, null, 2);
    navigator.clipboard.writeText(dataStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    setShowExportMenu(false);
  };

  return (
    <div className="flex flex-col gap-4 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-white shrink-0 border border-white/20">
            <Music size={24} />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl md:text-2xl font-bold text-text-main truncate max-w-[250px] sm:max-w-md lg:max-w-xl">
              {fileName}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-1.5 text-sm font-medium text-text-muted">
              <span className="text-white font-bold">{data?.key || "Inconnu"}</span>
              <span>•</span>
              <span>{data?.tempo || "--"} BPM</span>
              <span>•</span>
              <span>{data?.time_signature || "4/4"}</span>
              <span>•</span>
              <span>{formatDuration(data?.duration || 0)}</span>
            </div>
            {data?.scale && (
              <div className="text-xs text-text-muted/70 mt-1 truncate">
                {data.scale.join(" ")}
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2 shrink-0 relative">
          <button 
            onClick={onNewFile}
            className="flex items-center gap-2 bg-surface hover:bg-border text-text-main px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-border"
          >
            <FileAudio size={16} />
            <span className="hidden sm:inline">Nouveau morceau</span>
            <span className="sm:hidden">Nouveau</span>
          </button>
          
          <div className="relative">
            <button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-2 bg-white hover:bg-white/90 text-black px-4 py-2 rounded-lg text-sm font-bold transition-colors shadow-sm"
            >
              <Download size={16} />
              <span className="hidden sm:inline">Exporter</span>
            </button>
            
            {showExportMenu && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-xl shadow-xl overflow-hidden z-50 py-1">
                <button onClick={handleExportJSON} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-text-main hover:bg-surface transition-colors">
                  <FileJson size={16} className="text-text-muted" />
                  Exporter JSON
                </button>
                <button onClick={handleExportCSV} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-text-main hover:bg-surface transition-colors">
                  <FileText size={16} className="text-text-muted" />
                  Exporter CSV
                </button>
                <button onClick={handleCopyJSON} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-text-main hover:bg-surface transition-colors border-t border-border/50">
                  {copied ? <Check size={16} className="text-green-400" /> : <FileJson size={16} className="text-text-muted" />}
                  {copied ? "JSON Copié !" : "Copier JSON"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
