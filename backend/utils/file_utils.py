import os
import uuid
import time
from fastapi import UploadFile, HTTPException
from backend.config import MAX_FILE_SIZE, ALLOWED_EXTENSIONS, UPLOAD_DIR

def validate_and_save_file(file: UploadFile) -> str:
    if not os.path.exists(UPLOAD_DIR):
        os.makedirs(UPLOAD_DIR)

    cleanup_old_uploads() # Clean old files periodically

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Format audio non supporté.")

    # Read content to check size safely
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)
    
    if file_size > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="Fichier trop volumineux.")
        
    if file_size == 0:
        raise HTTPException(status_code=400, detail="Fichier vide ou illisible.")

    temp_filename = f"{uuid.uuid4()}{ext}"
    temp_filepath = os.path.join(UPLOAD_DIR, temp_filename)
    
    # Path traversal protection is natively handled by os.path.join 
    # and avoiding user input in the temp_filepath filename (uuid is used).

    with open(temp_filepath, "wb") as f:
        f.write(file.file.read())

    return temp_filepath

def cleanup_file(filepath: str):
    if filepath and os.path.exists(filepath):
        try:
            os.remove(filepath)
        except Exception:
            pass

def cleanup_old_uploads(max_age_seconds: int = 3600):
    """Supprime les fichiers temporaires plus vieux que `max_age_seconds` (1 heure par défaut)."""
    if not os.path.exists(UPLOAD_DIR):
        return
        
    current_time = time.time()
    for filename in os.listdir(UPLOAD_DIR):
        if filename == ".keep":
            continue
            
        filepath = os.path.join(UPLOAD_DIR, filename)
        if os.path.isfile(filepath):
            try:
                creation_time = os.path.getmtime(filepath)
                if current_time - creation_time > max_age_seconds:
                    os.remove(filepath)
            except Exception:
                pass
