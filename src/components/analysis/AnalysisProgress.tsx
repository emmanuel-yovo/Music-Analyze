import { useState, useEffect } from 'react';
import { Loader2, CheckCircle2, Circle } from 'lucide-react';

const STAGES = [
  "Upload du fichier",
  "Chargement audio",
  "Détection du tempo",
  "Détection de la tonalité",
  "Détection des accords",
  "Finalisation"
];

interface AnalysisProgressProps {
  filename: string;
  onCancel: () => void;
}

export function AnalysisProgress({ filename, onCancel }: AnalysisProgressProps) {
  const [currentStage, setCurrentStage] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStage(prev => Math.min(prev + 1, STAGES.length - 2)); 
    }, 1500); 
    return () => clearInterval(interval);
  }, []);

  return (
     <div className="w-full max-w-2xl bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm flex flex-col mx-auto" aria-live="polite" role="status">
        <h3 className="text-xl font-bold text-text-main mb-2">Analyse en cours...</h3>
        <p className="text-sm text-text-muted mb-8 truncate">{filename}</p>

        <div className="space-y-4 mb-8">
           {STAGES.map((stage, index) => {
               const isActive = index === currentStage;
               const isCompleted = index < currentStage;
               return (
                   <div key={stage} className={`flex items-center gap-3 transition-colors duration-300 ${isActive ? 'text-text-main' : isCompleted ? 'text-accent' : 'text-text-muted/40'}`}>
                       {isCompleted ? (
                         <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
                       ) : isActive ? (
                         <Loader2 className="w-5 h-5 animate-spin text-accent shrink-0" />
                       ) : (
                         <Circle className="w-5 h-5 shrink-0" />
                       )}
                       <span className={`text-sm ${isActive ? 'font-medium' : ''}`}>{stage}</span>
                   </div>
               )
           })}
        </div>

        <button 
          onClick={onCancel} 
          className="w-full py-3 px-4 border border-border rounded-xl text-sm font-medium text-text-muted hover:bg-surface hover:text-text-main transition-colors"
        >
            Annuler l'analyse
        </button>
     </div>
  );
}
