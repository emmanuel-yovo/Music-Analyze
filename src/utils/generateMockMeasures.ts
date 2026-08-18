export interface Measure {
  id: string;
  time: number;
}

export function generateMockMeasures(beats: number[], timeSignature: number = 4): Measure[] {
  if (!beats || beats.length === 0) return [];
  
  const measures: Measure[] = [];
  
  // Une mesure commence sur le premier beat de sa signature rythmique (ex: 1, 5, 9, 13...)
  for (let i = 0; i < beats.length; i += timeSignature) {
    measures.push({
      id: `M${Math.floor(i / timeSignature) + 1}`,
      time: beats[i]
    });
  }
  
  return measures;
}
