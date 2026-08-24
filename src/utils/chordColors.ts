export function getChordType(chordName: string): string {
  if (chordName.includes('maj7') || chordName.includes('Maj7')) return 'maj7';
  if (chordName.includes('m7') || chordName.includes('min7')) return 'm7';
  if (chordName.includes('sus')) return 'sus';
  if (chordName.includes('dim') || chordName.includes('°')) return 'dim';
  if (chordName.includes('7')) return '7';
  if (chordName.includes('m') || chordName.includes('min')) return 'm';
  return 'majeur';
}

// Solid vibrant colors matching the reference DAW UI
export function getChordColor(chordName: string): { bg: string; activeBg: string; text: string } {
  const type = getChordType(chordName);
  switch (type) {
    case 'majeur':
      return { bg: '#e85d4a', activeBg: '#ff6b57', text: '#ffffff' }; // coral red
    case 'm':
      return { bg: '#2ecc71', activeBg: '#3ddf80', text: '#ffffff' }; // green
    case '7':
      return { bg: '#e67e22', activeBg: '#f39c12', text: '#ffffff' }; // orange
    case 'm7':
      return { bg: '#9b59b6', activeBg: '#b06ec7', text: '#ffffff' }; // purple
    case 'maj7':
      return { bg: '#e84393', activeBg: '#fd5fae', text: '#ffffff' }; // pink
    case 'sus':
      return { bg: '#3498db', activeBg: '#5dade2', text: '#ffffff' }; // blue
    case 'dim':
      return { bg: '#c0392b', activeBg: '#e74c3c', text: '#ffffff' }; // dark red
    default:
      return { bg: '#636e72', activeBg: '#747f83', text: '#ffffff' }; // grey
  }
}

// Legacy Tailwind-based themes (kept for ChordLegend compatibility)
export function getChordTheme(chordName: string) {
  const type = getChordType(chordName);
  switch(type) {
    case 'maj7': 
      return { 
        base: 'bg-pink-500/10 text-pink-400 border-pink-500/20', 
        active: 'bg-pink-500/30 border-pink-400 text-pink-300 shadow-[0_0_15px_rgba(236,72,153,0.4)]' 
      };
    case 'm7': 
      return { 
        base: 'bg-purple-500/10 text-purple-400 border-purple-500/20', 
        active: 'bg-purple-500/30 border-purple-400 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.4)]' 
      };
    case 'sus': 
      return { 
        base: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20', 
        active: 'bg-cyan-500/30 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.4)]' 
      };
    case 'dim': 
      return { 
        base: 'bg-red-500/10 text-red-400 border-red-500/20', 
        active: 'bg-red-500/30 border-red-400 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.4)]' 
      };
    case '7': 
      return { 
        base: 'bg-orange-500/10 text-orange-400 border-orange-500/20', 
        active: 'bg-orange-500/30 border-orange-400 text-orange-300 shadow-[0_0_15px_rgba(249,115,22,0.4)]' 
      };
    case 'm': 
      return { 
        base: 'bg-blue-500/10 text-blue-400 border-blue-500/20', 
        active: 'bg-blue-500/30 border-blue-400 text-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.4)]' 
      };
    case 'majeur': 
    default: 
      return { 
        base: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', 
        active: 'bg-emerald-500/30 border-emerald-400 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.4)]' 
      };
  }
}
