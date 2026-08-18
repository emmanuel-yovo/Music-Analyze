import librosa
from fastapi import HTTPException
from backend.config import TARGET_SR, MAX_DURATION

def load_audio(file_path: str):
    """
    Loads audio, converts to mono, normalizes, and separates harmonic/percussive components.
    """
    try:
        # Load audio in mono, with target sample rate
        y, sr = librosa.load(file_path, sr=TARGET_SR, mono=True)
        duration = float(librosa.get_duration(y=y, sr=sr))
        
        if duration > MAX_DURATION:
            raise HTTPException(status_code=413, detail="Durée audio maximale dépassée.")
            
        # Normalize audio reasonably
        y = librosa.util.normalize(y)
        
        # Harmonic-Percussive Source Separation
        y_harmonic, y_percussive = librosa.effects.hpss(y, margin=(1.0, 1.0))
        
        return y, y_harmonic, y_percussive, sr, duration
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=422, detail="Impossible de lire le fichier audio.")
