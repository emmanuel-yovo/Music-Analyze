import { AlertTriangle, X, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ErrorMessageProps {
  message: string;
  onClose: () => void;
  onRetry?: () => void;
}

export function ErrorMessage({ message, onClose, onRetry }: ErrorMessageProps) {
  // Split message if there's a title and description
  const parts = message.split('. ');
  const title = parts[0] + (parts.length > 1 ? '.' : '');
  const description = parts.slice(1).join('. ');

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex gap-3 items-start w-full max-w-2xl text-left shadow-sm"
      >
        <AlertTriangle size={20} className="shrink-0 mt-0.5" />
        <div className="flex-1">
          <h4 className="font-semibold text-sm">{title}</h4>
          {description && <p className="text-sm opacity-80 mt-1">{description}</p>}
          {onRetry && (
            <button 
              onClick={onRetry} 
              className="mt-3 flex items-center gap-2 text-xs font-medium bg-red-500/20 hover:bg-red-500/30 text-red-300 px-3 py-1.5 rounded-lg transition-colors border border-transparent hover:border-red-500/30"
            >
              <RefreshCw size={14} />
              Réessayer
            </button>
          )}
        </div>
        <button 
          onClick={onClose}
          className="text-red-400/70 hover:text-red-400 transition-colors p-1 rounded-md hover:bg-red-500/10"
          aria-label="Fermer l'erreur"
        >
          <X size={16} />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
