import { getChordColor } from '../../utils/chordColors';

export function ChordLegend() {
  const types = [
    { label: "Majeur", chord: "C" },
    { label: "Mineur", chord: "Cm" },
    { label: "7ème", chord: "C7" },
    { label: "m7", chord: "Cm7" },
    { label: "Maj7", chord: "Cmaj7" },
    { label: "Sus", chord: "Csus4" },
    { label: "Dim", chord: "Cdim" },
    { label: "Autre", chord: "X" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-border/30">
      <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Légende des accords</span>
      {types.map(({ label, chord }) => {
        const colors = getChordColor(chord);
        return (
          <div key={label} className="flex items-center gap-1.5">
            <div 
              className="w-3.5 h-3.5 rounded-sm"
              style={{ backgroundColor: colors.bg }}
            />
            <span className="text-[11px] font-medium text-text-main">{label}</span>
          </div>
        );
      })}
    </div>
  );
}
