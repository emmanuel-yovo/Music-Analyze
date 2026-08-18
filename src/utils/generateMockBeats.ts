export function generateMockBeats(duration: number, tempo: number): number[] {
  if (!duration || !tempo || tempo <= 0) return [];
  
  const beatInterval = 60 / tempo;
  const beats: number[] = [];
  
  // Générer des beats jusqu'à la fin de la durée
  for (let t = 0; t <= duration; t += beatInterval) {
    beats.push(t);
  }
  
  return beats;
}
