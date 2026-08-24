import { ChordData } from './getActiveChord';

/**
 * Quantize chord boundaries to the nearest beat positions.
 * This snaps each chord's start/end to the closest beat,
 * so chords align perfectly with the beat/measure grid.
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
      // beats are sorted, so if we're moving away we can stop
      if (beats[i] > time + minDiff) break;
    }
    return closest;
  }

  function countBeatsInRange(start: number, end: number): number {
    let count = 0;
    for (const beat of beats) {
      if (beat >= start && beat < end) count++;
    }
    return Math.max(count, 1);
  }

  return chords.map(chord => {
    const snappedStart = findNearestBeat(chord.start);
    const snappedEnd = findNearestBeat(chord.end);
    const beatCount = countBeatsInRange(snappedStart, snappedEnd);
    
    return {
      ...chord,
      start: snappedStart,
      end: snappedEnd > snappedStart ? snappedEnd : chord.end,
      _beatCount: beatCount,
    };
  });
}
