import { ChordData } from './getActiveChord';

/**
 * Quantize chord boundaries using strict musical rules (Moises / BandLab style):
 * 1. Uses downbeats to segment the song into measures.
 * 2. Enforces harmonic rhythm on half-measures (or full measures).
 * 3. Smooths out passing notes completely.
 * 4. Merges consecutive identical chords into solid blocks.
 */
export function quantizeChordsToBeats(chords: ChordData[], beats: number[], downbeats?: number[]): ChordData[] {
  if (!beats || beats.length < 2 || !chords || chords.length === 0) {
    return chords;
  }

  const result: ChordData[] = [];

  // Helper to find the dominant chord in a time range
  const getDominantChord = (start: number, end: number): string => {
    const overlapping = chords.filter(c => c.start < end && c.end > start);
    if (overlapping.length === 0) return "N.C.";

    const chordDurations = new Map<string, number>();
    for (const c of overlapping) {
      const overlapStart = Math.max(c.start, start);
      const overlapEnd = Math.min(c.end, end);
      const current = chordDurations.get(c.chord) || 0;
      chordDurations.set(c.chord, current + (overlapEnd - overlapStart));
    }

    let maxDur = -1;
    let dominant = "N.C.";
    for (const [chord, dur] of chordDurations.entries()) {
      if (dur > maxDur) {
        maxDur = dur;
        dominant = chord;
      }
    }
    return dominant;
  };

  // Build a timeline of chords forced onto the musical grid
  const gridChords: { chord: string, start: number, end: number }[] = [];

  // If we have downbeats, we use them to build measure-based slots (like Moises)
  if (downbeats && downbeats.length > 1) {
    for (let i = 0; i < downbeats.length - 1; i++) {
      const measureStart = downbeats[i];
      const measureEnd = downbeats[i + 1];
      
      // Find beats inside this measure
      const measureBeats = beats.filter(b => b >= measureStart && b < measureEnd);
      
      if (measureBeats.length >= 4) {
        // Typical 4/4 or 6/8: split measure in half for harmonic rhythm
        const midPoint = measureBeats[Math.floor(measureBeats.length / 2)];
        
        const firstHalf = getDominantChord(measureStart, midPoint);
        const secondHalf = getDominantChord(midPoint, measureEnd);
        
        gridChords.push({ chord: firstHalf, start: measureStart, end: midPoint });
        gridChords.push({ chord: secondHalf, start: midPoint, end: measureEnd });
      } else {
        // Short measure (e.g. 3/4 or less): one chord per measure
        const measureChord = getDominantChord(measureStart, measureEnd);
        gridChords.push({ chord: measureChord, start: measureStart, end: measureEnd });
      }
    }
  } else {
    // Fallback if no downbeats: use 2-beat slots for stability
    for (let i = 0; i < beats.length - 1; i += 2) {
      const slotStart = beats[i];
      const slotEnd = beats[i + 2] || beats[beats.length - 1]; // Take 2 beats, or the last one available
      const slotChord = getDominantChord(slotStart, slotEnd);
      gridChords.push({ chord: slotChord, start: slotStart, end: slotEnd });
    }
  }

  if (gridChords.length === 0) return chords;

  // Merge consecutive identical chords into unified blocks
  let currentStart = gridChords[0].start;
  let currentChord = gridChords[0].chord;

  for (let i = 1; i < gridChords.length; i++) {
    if (gridChords[i].chord !== currentChord) {
      if (currentChord !== "N.C.") {
        result.push({
          chord: currentChord,
          start: currentStart,
          end: gridChords[i].start,
        });
      }
      currentStart = gridChords[i].start;
      currentChord = gridChords[i].chord;
    }
  }

  // Push the final block
  if (currentChord !== "N.C.") {
    result.push({
      chord: currentChord,
      start: currentStart,
      end: gridChords[gridChords.length - 1].end,
    });
  }

  return result;
}
