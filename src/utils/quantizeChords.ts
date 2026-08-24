import { ChordData } from './getActiveChord';

/**
 * Quantize chord boundaries to the nearest beat positions.
 * - Snaps each chord's start/end to the closest beat
 * - Removes very short chords (passing notes < 0.5 beat)
 * - Merges consecutive identical chords
 * - Fills gaps to ensure a continuous timeline
 */
export function quantizeChordsToBeats(chords: ChordData[], beats: number[]): ChordData[] {
  if (!beats || beats.length === 0 || !chords || chords.length === 0) {
    return chords;
  }

  function findNearestBeat(time: number): number {
    let closest = beats[0];
    let minDiff = Math.abs(time - closest);
    
    for (let i = 1; i < beats.length; i++) {
      const diff = Math.abs(time - beats[i]);
      if (diff < minDiff) {
        minDiff = diff;
        closest = beats[i];
      }
      if (beats[i] > time + minDiff) break;
    }
    return closest;
  }

  // 1. Snap start and end to the nearest beats
  const snappedChords = chords.map(chord => ({
    ...chord,
    start: findNearestBeat(chord.start),
    end: findNearestBeat(chord.end),
  }));

  // 2. Filter out chords that are too short (start == end after snapping)
  const validChords = snappedChords.filter(c => c.end > c.start);

  if (validChords.length === 0) return chords;

  // 3. Merge identical consecutive chords and fill gaps
  const merged: ChordData[] = [{ ...validChords[0] }]; // Clone to avoid mutating original

  for (let i = 1; i < validChords.length; i++) {
    const current = { ...validChords[i] };
    const last = merged[merged.length - 1];

    if (current.chord === last.chord) {
      // Merge identical adjacent chords
      last.end = Math.max(last.end, current.end);
    } else {
      // Manage gaps and overlaps
      if (current.start > last.end) {
        // Fill gap by extending the previous chord
        last.end = current.start;
      } else if (current.start < last.end) {
        // Resolve overlap (current chord yields to the last chord)
        current.start = last.end;
        if (current.start >= current.end) continue; // Skip if totally eclipsed
      }
      
      merged.push(current);
    }
  }

  return merged;
}
