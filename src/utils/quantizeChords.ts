import { ChordData } from './getActiveChord';

/**
 * Smooths raw chord data to remove noise and passing chords,
 * while preserving the exact original timing of the valid chords.
 * This ensures chords stay perfectly synchronized with the music (no grid snapping offset).
 */
export function quantizeChordsToBeats(chords: ChordData[], beats: number[], downbeats?: number[]): ChordData[] {
  if (!chords || chords.length === 0) return chords;

  // 1. First pass: Merge identical consecutive chords
  let merged: ChordData[] = [{ ...chords[0] }];
  
  for (let i = 1; i < chords.length; i++) {
    const current = { ...chords[i] };
    const last = merged[merged.length - 1];

    if (current.chord === last.chord) {
      last.end = Math.max(last.end, current.end);
    } else {
      merged.push(current);
    }
  }

  // 2. Second pass: Remove short "noise" chords (e.g. < 0.4 seconds)
  // by absorbing them into the previous or next chord.
  const minDuration = 0.4; // seconds
  const smoothed: ChordData[] = [];

  for (let i = 0; i < merged.length; i++) {
    const current = merged[i];
    const duration = current.end - current.start;

    if (duration < minDuration && i > 0 && i < merged.length - 1) {
      // It's a short transient chord in the middle. Absorb it.
      // We extend the PREVIOUS chord to cover this short chord's time.
      const last = smoothed[smoothed.length - 1];
      if (last) {
        last.end = current.end;
      }
    } else {
      smoothed.push({ ...current });
    }
  }

  // 3. Third pass: Clean up any gaps that might have formed (though our logic above shouldn't create gaps)
  // and do one final merge in case removing a middle chord made two identical chords adjacent
  const finalResult: ChordData[] = [smoothed[0]];
  
  for (let i = 1; i < smoothed.length; i++) {
    const current = smoothed[i];
    const last = finalResult[finalResult.length - 1];

    if (current.chord === last.chord) {
      last.end = Math.max(last.end, current.end);
    } else {
      // Ensure no gaps
      if (current.start > last.end) {
        last.end = current.start;
      } else if (current.start < last.end) {
        current.start = last.end;
      }
      if (current.start < current.end) {
        finalResult.push(current);
      }
    }
  }

  return finalResult;
}
