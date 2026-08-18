import librosa
from fastapi import HTTPException
from config import TARGET_SR, MAX_DURATION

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
        
        # Bypass Harmonic-Percussive Source Separation to save CPU on Render Free Tier
        y_harmonic, y_percussive = y, y
        
        return y, y_harmonic, y_percussive, sr, duration
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=422, detail="Impossible de lire le fichier audio.")
