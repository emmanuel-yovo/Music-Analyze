export function validateAnalysisResult(data: any): boolean {
  if (!data) return false;
  
  const requiredFields = [
    'key', 
    'root', 
    'mode', 
    'confidence', 
    'scale', 
    'tempo', 
    'duration', 
    'time_signature', 
    'beats', 
    'measures', 
    'chords'
  ];
  
  for (const field of requiredFields) {
    if (!(field in data)) {
      console.error(`Validation failed: missing field ${field}`);
      return false;
    }
  }
  
  return true;
}
