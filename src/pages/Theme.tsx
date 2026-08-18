import { motion } from "motion/react";
import { Palette, Sun, Moon, Monitor } from "lucide-react";
import { cn } from "../lib/utils";
import { useTheme, DisplayMode } from "../contexts/ThemeContext";

const ACCENT_COLORS = [
  { id: 'white', name: 'Blanc Pur', value: '#ffffff' },
  { id: 'green', name: 'Vert Émeraude', value: '#22c55e' },
  { id: 'blue', name: 'Bleu Océan', value: '#3b82f6' },
  { id: 'purple', name: 'Violet Améthyste', value: '#a855f7' },
  { id: 'orange', name: 'Orange Feu', value: '#f97316' },
  { id: 'pink', name: 'Rose Nuit', value: '#ec4899' },
];

export function Theme() {
  const { activeAccent, setActiveAccent, displayMode, setDisplayMode } = useTheme();

  const handleAccentChange = (color: string) => {
    setActiveAccent(color);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 md:p-10 max-w-4xl mx-auto"
    >
      <div className="mb-10 space-y-4">
        <h1 className="text-3xl md:text-4xl font-bold font-display tracking-tight text-text-main">
          Thème & Apparence
        </h1>
        <p className="text-text-muted text-lg">
          Personnalisez l'interface selon vos préférences.
        </p>
      </div>

      <div className="space-y-8">
        <section className="bg-card border border-border rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <Palette size={20} className="text-accent" />
            <h2 className="text-xl font-semibold text-text-main">Couleur d'accentuation</h2>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {ACCENT_COLORS.map((color) => {
              const isActive = activeAccent === color.value || activeAccent === color.name;
              return (
                <button
                  key={color.id}
                  onClick={() => handleAccentChange(color.value)}
                  className={cn(
                    "flex flex-col items-center gap-3 p-4 rounded-xl border transition-all duration-200",
                    isActive 
                      ? "border-accent bg-accent/5 shadow-sm" 
                      : "border-border hover:border-text-muted/30 bg-surface"
                  )}
                >
                  <div 
                    className="w-8 h-8 rounded-full shadow-sm ring-2 ring-offset-2 ring-offset-card transition-transform duration-200"
                    style={{ 
                      backgroundColor: color.value,
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderWidth: '1px',
                      transform: isActive ? 'scale(1.1)' : 'scale(1)'
                    }}
                  />
                  <span className={cn(
                    "text-xs font-medium text-center",
                    isActive ? "text-text-main" : "text-text-muted"
                  )}>
                    {color.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-card border border-border rounded-2xl p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Sun size={20} className="text-text-muted" />
              <h2 className="text-xl font-semibold text-text-main">Mode d'affichage</h2>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button 
              onClick={() => setDisplayMode('light')}
              className={cn("flex items-center justify-center gap-3 p-4 rounded-xl border transition-all duration-200", 
                displayMode === 'light' ? "border-accent bg-accent/5" : "border-border bg-surface hover:border-text-muted/30"
              )}
            >
              <Sun size={18} className={displayMode === 'light' ? "text-accent" : "text-text-muted"} />
              <span className={cn("text-sm font-medium", displayMode === 'light' ? "text-text-main" : "text-text-muted")}>Clair</span>
            </button>
            <button 
              onClick={() => setDisplayMode('dark')}
              className={cn("flex items-center justify-center gap-3 p-4 rounded-xl border transition-all duration-200", 
                displayMode === 'dark' ? "border-accent bg-accent/5" : "border-border bg-surface hover:border-text-muted/30"
              )}
            >
              <Moon size={18} className={displayMode === 'dark' ? "text-accent" : "text-text-muted"} />
              <span className={cn("text-sm font-medium", displayMode === 'dark' ? "text-text-main" : "text-text-muted")}>Sombre</span>
            </button>
            <button 
              onClick={() => setDisplayMode('system')}
              className={cn("flex items-center justify-center gap-3 p-4 rounded-xl border transition-all duration-200", 
                displayMode === 'system' ? "border-accent bg-accent/5" : "border-border bg-surface hover:border-text-muted/30"
              )}
            >
              <Monitor size={18} className={displayMode === 'system' ? "text-accent" : "text-text-muted"} />
              <span className={cn("text-sm font-medium", displayMode === 'system' ? "text-text-main" : "text-text-muted")}>Système</span>
            </button>
          </div>
        </section>
      </div>
    </motion.div>
  );
}
