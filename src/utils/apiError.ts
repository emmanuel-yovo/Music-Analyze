import { ApiError } from "../api/analysisApi";

export function getErrorMessage(error: any): string {
  if (error.name === 'AbortError') {
    return "Analyse annulée.";
  }
  
  if (error instanceof ApiError) {
    if (error.status === 413) return "Le fichier est trop volumineux. La taille maximale autorisée est de 50 MB.";
    if (error.status === 422) return "Impossible de lire ce fichier audio. Vérifiez que le fichier n'est pas corrompu.";
    if (error.status === 500) return "L'analyse a rencontré une erreur. Veuillez réessayer.";
  }
  
  if (error.name === 'TypeError' && error.message.includes('fetch')) {
    return "Impossible de contacter le moteur d'analyse. Vérifiez que le backend est lancé.";
  }

  return "Une erreur inconnue s'est produite. Veuillez réessayer.";
}
