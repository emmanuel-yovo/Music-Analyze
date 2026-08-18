export interface ChordData {
  start: number;
  end: number;
  chord: string;
  confidence?: number;
}

export function getActiveChord(chords: ChordData[], currentTime: number): ChordData | null {
  if (!chords || chords.length === 0) return null;

  // Recherche binaire pour trouver l'accord actif efficacement
  let low = 0;
  let high = chords.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const current = chords[mid];

    if (currentTime >= current.start && currentTime < current.end) {
      return current;
    } else if (currentTime < current.start) {
      high = mid - 1;
    } else {
      low = mid + 1;
    }
  }

  // Si on est exactement à la fin du dernier accord (ou très proche)
  const lastChord = chords[chords.length - 1];
  if (currentTime >= lastChord.end && currentTime - lastChord.end < 0.5) {
    return lastChord;
  }

  return null;
}
