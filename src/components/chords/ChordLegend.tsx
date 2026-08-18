import { getChordTheme } from '../../utils/chordColors';

export function ChordLegend() {
  const types = [
    { label: "Majeur", type: "majeur", chord: "C" },
    { label: "Mineur", type: "m", chord: "Cm" },
    { label: "7", type: "7", chord: "C7" },
    { label: "m7", type: "m7", chord: "Cm7" },
    { label: "Maj7", type: "maj7", chord: "Cmaj7" },
    { label: "Sus", type: "sus", chord: "Csus4" },
    { label: "Dim", type: "dim", chord: "Cdim" },
  ];

  return (
    <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-3 sm:gap-6 mt-6 p-4 bg-surface/50 rounded-xl border border-border">
      <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Légende</span>
      <div className="flex flex-wrap items-center gap-4">
        {types.map(({ label, chord }) => {
          const theme = getChordTheme(chord);
          return (
            <div key={label} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full border ${theme.active}`} />
              <span className="text-xs font-medium text-text-main">{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
