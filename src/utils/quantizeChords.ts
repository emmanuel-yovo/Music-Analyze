import { ChordData } from './getActiveChord';

/**
 * Quantize chord boundaries using musical rules:
 * 1. Harmonic rhythm is bound to the beat grid (chords change exactly on beats).
 * 2. Determines the dominant harmony for each beat.
 * 3. Smooths out isolated 1-beat passing chords (anomalies).
 * 4. Merges consecutive identical chords into solid blocks.
 */
export function quantizeChordsToBeats(chords: ChordData[], beats: number[]): ChordData[] {
  if (!beats || beats.length < 2 || !chords || chords.length === 0) {
    return chords;
  }

  // 1. Assign a single chord to each beat interval based on dominant duration
  const beatChords: string[] = [];

  for (let i = 0; i < beats.length - 1; i++) {
    const beatStart = beats[i];
    const beatEnd = beats[i + 1];

    // Find all chords that overlap with this beat
    const overlapping = chords.filter(c => c.start < beatEnd && c.end > beatStart);

    if (overlapping.length === 0) {
      beatChords.push("N.C."); // No chord detected
      continue;
    }

    // Calculate duration of each overlapping chord within this beat
    const chordDurations = new Map<string, number>();
    for (const c of overlapping) {
      const overlapStart = Math.max(c.start, beatStart);
      const overlapEnd = Math.min(c.end, beatEnd);
      const overlapDuration = overlapEnd - overlapStart;
      
      const current = chordDurations.get(c.chord) || 0;
      chordDurations.set(c.chord, current + overlapDuration);
    }

    // Find the chord with the maximum duration in this beat
    let dominantChord = "N.C.";
    let maxDuration = -1;
    for (const [chordName, dur] of chordDurations.entries()) {
      if (dur > maxDuration) {
        maxDuration = dur;
        dominantChord = chordName;
      }
    }

    beatChords.push(dominantChord);
  }

  if (beatChords.length === 0) return chords;

  // 2. Musical smoothing:
  // In popular music, chords rarely change for just 1 beat and revert back,
  // those are usually melody passing notes confusing the detector.
  // We apply a filter: if a beat is surrounded by the same chord, it gets absorbed.
  const smoothedChords = [...beatChords];
  for (let i = 1; i < smoothedChords.length - 1; i++) {
    if (smoothedChords[i-1] === smoothedChords[i+1] && smoothedChords[i] !== smoothedChords[i-1]) {
      smoothedChords[i] = smoothedChords[i-1];
    }
  }

  // 3. Group consecutive identical chords into solid blocks
  const result: ChordData[] = [];
  let currentStartBeat = 0;
  let currentChord = smoothedChords[0];

  for (let i = 1; i < smoothedChords.length; i++) {
    if (smoothedChords[i] !== currentChord) {
      if (currentChord !== "N.C.") {
        result.push({
          chord: currentChord,
          start: beats[currentStartBeat],
          end: beats[i],
        });
      }
      currentStartBeat = i;
      currentChord = smoothedChords[i];
    }
  }

  // Push the final block
  if (currentChord !== "N.C.") {
    result.push({
      chord: currentChord,
      start: beats[currentStartBeat],
      end: beats[beats.length - 1], // End of the last beat
    });
  }

  // 4. (Optional fallback) If the song continues after the last detected beat, 
  // we could extend the last chord, but sticking strictly to the beat grid is safer.

  return result;
}
