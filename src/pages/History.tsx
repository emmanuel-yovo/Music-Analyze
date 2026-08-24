import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Calendar, Clock, Music, ArrowRight, Trash2, Loader2, Search, Download, Trash } from "lucide-react";
import { getUserHistory, clearUserHistory, deleteHistoryItem, HistoryItem } from "../api/db";
import { useAuth } from "../contexts/AuthContext";

interface HistoryProps {
  onSelectHistory?: (item: HistoryItem) => void;
}

export function History({ onSelectHistory }: HistoryProps = {}) {
  const { currentUser } = useAuth();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "name">("date");

  useEffect(() => {
    async function loadHistory() {
      if (currentUser) {
        setLoading(true);
        const data = await getUserHistory(currentUser.uid);
        setHistory(data);
        setLoading(false);
      }
    }
    loadHistory();
  }, [currentUser]);

  const handleClearHistory = async () => {
    if (!currentUser) return;
    const confirmed = window.confirm("Êtes-vous sûr de vouloir effacer tout votre historique ?");
    if (confirmed) {
      setLoading(true);
      await clearUserHistory(currentUser.uid);
      setHistory([]);
      setLoading(false);
    }
  };

  const handleDeleteItem = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!currentUser) return;
    const confirmed = window.confirm("Supprimer cette analyse de l'historique ?");
    if (confirmed) {
      await deleteHistoryItem(currentUser.uid, id);
      setHistory(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleExportItem = (e: React.MouseEvent, item: HistoryItem) => {
    e.stopPropagation();
    const dataStr = JSON.stringify(item.analysisData || item, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${item.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_analysis.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredHistory = history
    .filter(item => 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.key.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      return b.timestamp.getTime() - a.timestamp.getTime();
    });

  const hasHistory = history.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 md:p-10 max-w-5xl mx-auto"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold font-display tracking-tight text-text-main">
            Mes Analyses
          </h1>
          <p className="text-text-muted text-lg">
            Retrouvez et gérez vos analyses récentes.
          </p>
        </div>
        {hasHistory && (
          <button 
            onClick={handleClearHistory}
            disabled={loading}
            className="flex items-center gap-2 text-sm font-medium text-text-muted hover:text-red-400 transition-colors px-4 py-2 bg-surface border border-border rounded-lg disabled:opacity-50 shrink-0"
          >
            <Trash2 size={16} />
            Tout effacer
          </button>
        )}
      </div>

      {hasHistory && (
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
            <input
              type="text"
              placeholder="Rechercher un morceau, une tonalité..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-surface border border-border rounded-xl text-text-main placeholder-text-muted focus:outline-none focus:border-accent transition-colors"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "date" | "name")}
            className="px-4 py-2.5 bg-surface border border-border rounded-xl text-text-main focus:outline-none focus:border-accent transition-colors appearance-none cursor-pointer min-w-[140px]"
          >
            <option value="date">Plus récents</option>
            <option value="name">Alphabétique</option>
          </select>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      ) : !hasHistory ? (
        <div className="flex flex-col items-center justify-center p-12 bg-surface/50 border border-dashed border-border rounded-2xl text-center">
          <div className="w-16 h-16 bg-card border border-border rounded-full flex items-center justify-center text-text-muted mb-4">
            <Clock size={24} />
          </div>
          <h3 className="text-lg font-bold text-text-main mb-2">Aucun historique</h3>
          <p className="text-text-muted max-w-md">
            Vos analyses apparaîtront ici. Commencez par analyser un morceau depuis le tableau de bord.
          </p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-surface/50 border border-dashed border-border rounded-2xl text-center">
          <Search size={32} className="text-text-muted mb-4" />
          <h3 className="text-lg font-bold text-text-main mb-2">Aucun résultat</h3>
          <p className="text-text-muted">Aucune analyse ne correspond à votre recherche.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredHistory.map((item, index) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              key={item.id}
              onClick={() => onSelectHistory?.(item)}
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

              <div className="flex items-center gap-4 md:gap-6 justify-between md:justify-end border-t md:border-t-0 border-border pt-4 md:pt-0 mt-2 md:mt-0 w-full md:w-auto">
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
                
                <div className="flex items-center gap-2 ml-auto">
                  <button 
                    onClick={(e) => handleExportItem(e, item)}
                    className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted hover:text-accent hover:border-accent transition-colors"
                    title="Exporter (JSON)"
                  >
                    <Download size={14} />
                  </button>
                  <button 
                    onClick={(e) => handleDeleteItem(e, item.id)}
                    className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted hover:text-red-400 hover:border-red-400/50 transition-colors"
                    title="Supprimer"
                  >
                    <Trash size={14} />
                  </button>
                  <div className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted group-hover:bg-white group-hover:text-black group-hover:border-white transition-colors ml-2">
                    <ArrowRight size={16} />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
