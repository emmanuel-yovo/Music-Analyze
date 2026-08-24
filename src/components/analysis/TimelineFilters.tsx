import { useState, useRef, useEffect } from "react";
import { Filter, Check } from "lucide-react";
import { cn } from "../../lib/utils";

export interface TimelineLayerState {
  sections: boolean;
  measures: boolean;
  beats: boolean;
  chords: boolean;
}

interface TimelineFiltersProps {
  visibleLayers: TimelineLayerState;
  setVisibleLayers: (updater: (prev: TimelineLayerState) => TimelineLayerState) => void;
}

export function TimelineFilters({ visibleLayers, setVisibleLayers }: TimelineFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleLayer = (layer: keyof TimelineLayerState) => {
    setVisibleLayers(prev => ({ ...prev, [layer]: !prev[layer] }));
  };

  const options: { id: keyof TimelineLayerState, label: string }[] = [
    { id: 'sections', label: 'Sections' },
    { id: 'measures', label: 'Mesures' },
    { id: 'beats', label: 'Beats' },
    { id: 'chords', label: 'Accords' },
  ];

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border",
          isOpen ? "bg-surface border-border text-white" : "bg-transparent border-transparent text-text-muted hover:text-text-main hover:bg-surface/50"
        )}
      >
        <Filter size={14} />
        Filtres
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 right-0 w-48 bg-card border border-border rounded-xl shadow-xl z-[100] py-2 flex flex-col">
          <div className="px-3 pb-2 mb-2 border-b border-border text-xs font-bold text-text-muted uppercase tracking-wider">
            Afficher / Masquer
          </div>
          {options.map((option) => {
            const isChecked = visibleLayers[option.id];
            return (
              <button
                key={option.id}
                onClick={() => toggleLayer(option.id)}
                className="flex items-center gap-3 px-4 py-2 hover:bg-surface transition-colors text-left"
              >
                <div className={cn(
                  "w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors",
                  isChecked ? "bg-accent border-accent text-black" : "border-border"
                )}>
                  {isChecked && <Check size={12} strokeWidth={3} />}
                </div>
                <span className="text-sm font-medium text-text-main">{option.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
