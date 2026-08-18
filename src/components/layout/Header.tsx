import { Download, FileAudio, Menu, Music } from "lucide-react";
import { motion } from "motion/react";
import { ViewState } from "../../App";

interface HeaderProps {
  onMenuClick: () => void;
  title?: string;
  fileName?: string | null;
  onNavigate?: (view: ViewState) => void;
}

export function Header({ onMenuClick, fileName, onNavigate }: HeaderProps) {
  return (
    <header className="absolute top-4 left-4 right-4 md:left-6 md:right-6 z-30 h-16 rounded-2xl border border-border/50 bg-surface/70 backdrop-blur-md shadow-sm flex items-center justify-between px-4 md:px-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 -ml-2 rounded-lg text-text-muted hover:text-text-main hover:bg-white/5 md:hidden transition-colors"
          aria-label="Menu"
        >
          <Menu size={20} />
        </button>
        
        <motion.div
          whileHover={{ scale: 1.02 }}
          onClick={() => onNavigate && onNavigate('dashboard')}
          className="flex items-center gap-3 text-text-main cursor-pointer"
        >
          <div className="bg-white/10 p-2 rounded-lg text-white">
            <Music size={18} />
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="font-bold text-sm tracking-wide">
              Music Analyzer
            </span>
          </div>
        </motion.div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="hidden lg:flex items-center text-sm text-text-muted max-w-[200px] truncate">
          {fileName || "Aucun fichier chargé"}
        </div>
        
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 bg-surface hover:bg-border text-text-main px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-border/50">
            <FileAudio size={16} />
            <span className="hidden sm:inline">Nouveau fichier</span>
            <span className="sm:hidden">Nouveau</span>
          </button>
          
          <button className="flex items-center gap-2 bg-white text-black hover:bg-white/90 px-4 py-2 rounded-lg text-sm font-bold transition-colors shadow-sm">
            <Download size={16} />
            <span className="hidden sm:inline">Exporter</span>
          </button>
        </div>
      </div>
    </header>
  );
}
