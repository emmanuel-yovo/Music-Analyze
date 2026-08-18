import { motion } from "motion/react";
import { Calendar, Clock, Music, ArrowRight, Trash2 } from "lucide-react";
import { cn } from "../lib/utils";

// Mock data for demonstration purposes
const MOCK_HISTORY = [
  { id: 1, name: "Summer_Vibes_Master.wav", date: "Il y a 2 heures", duration: "3:45", key: "C Major", tempo: "120 BPM" },
  { id: 2, name: "Vocals_Take_3.mp3", date: "Hier", duration: "1:20", key: "A Minor", tempo: "95 BPM" },
  { id: 3, name: "Beat_Idea_04.wav", date: "15 Août 2026", duration: "2:15", key: "F# Minor", tempo: "140 BPM" },
];

export function History() {
  const hasHistory = MOCK_HISTORY.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 md:p-10 max-w-5xl mx-auto"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold font-display tracking-tight text-text-main">
            Historique
          </h1>
          <p className="text-text-muted text-lg">
            Retrouvez vos analyses récentes.
          </p>
        </div>
        {hasHistory && (
          <button className="flex items-center gap-2 text-sm font-medium text-text-muted hover:text-red-400 transition-colors px-4 py-2 bg-surface border border-border rounded-lg">
            <Trash2 size={16} />
            Tout effacer
          </button>
        )}
      </div>

      {!hasHistory ? (
        <div className="flex flex-col items-center justify-center p-12 bg-surface/50 border border-dashed border-border rounded-2xl text-center">
          <div className="w-16 h-16 bg-card border border-border rounded-full flex items-center justify-center text-text-muted mb-4">
            <Clock size={24} />
          </div>
          <h3 className="text-lg font-bold text-text-main mb-2">Aucun historique</h3>
          <p className="text-text-muted max-w-md">
            Vos analyses apparaîtront ici. Commencez par analyser un morceau depuis le tableau de bord.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {MOCK_HISTORY.map((item, index) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              key={item.id}
              className="group flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-card border border-border hover:border-text-muted/30 rounded-2xl transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-surface border border-border rounded-xl flex items-center justify-center text-text-main shrink-0">
                  <Music size={20} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-text-main truncate">
                    {item.name}
                  </h3>
                  <div className="flex items-center gap-3 mt-1 text-sm text-text-muted">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={14} />
                      {item.date}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-border" />
                    <span className="flex items-center gap-1.5">
                      <Clock size={14} />
                      {item.duration}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 md:gap-8 justify-between md:justify-end border-t md:border-t-0 border-border pt-4 md:pt-0 mt-2 md:mt-0">
                <div className="flex items-center gap-6">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Tonalité</span>
                    <span className="text-sm font-medium text-text-main">{item.key}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Tempo</span>
                    <span className="text-sm font-medium text-text-main">{item.tempo}</span>
                  </div>
                </div>
                
                <div className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted group-hover:bg-white group-hover:text-black group-hover:border-white transition-colors shrink-0">
                  <ArrowRight size={16} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
