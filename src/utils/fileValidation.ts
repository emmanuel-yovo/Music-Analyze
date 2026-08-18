export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
export const ALLOWED_TYPES = ['audio/mpeg', 'audio/wav', 'audio/x-wav'];
export const ALLOWED_EXTENSIONS = ['.mp3', '.wav'];

export function validateAudioFile(file: File) {
  if (!file) {
    return { valid: false, error: "Aucun fichier sélectionné." };
  }
  
  const isTypeValid = ALLOWED_TYPES.includes(file.type);
  const isExtensionValid = ALLOWED_EXTENSIONS.some(ext => file.name.toLowerCase().endsWith(ext));
  
  if (!isTypeValid && !isExtensionValid) {
    return { 
      valid: false, 
      error: "Format non supporté. Seuls les fichiers MP3 et WAV sont acceptés." 
    };
  }
  
  if (file.size > MAX_FILE_SIZE) {
    return { 
      valid: false, 
      error: "Fichier trop volumineux. La taille maximale autorisée est de 50 MB." 
    };
  }
  
  return { valid: true, error: null };
}
