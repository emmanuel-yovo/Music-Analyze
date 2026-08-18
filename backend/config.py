import os
from dotenv import load_dotenv

load_dotenv()

MAX_FILE_SIZE = int(os.getenv("MAX_FILE_SIZE_MB", "50")) * 1024 * 1024 # MB to bytes
ALLOWED_EXTENSIONS = {".mp3", ".wav"}
MAX_DURATION = int(os.getenv("MAX_AUDIO_DURATION", "900")) # seconds
TARGET_SR = 11025 # Reduced from 22050 to dramatically speed up processing without losing chord/beat accuracy
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
BACKEND_HOST = os.getenv("BACKEND_HOST", "0.0.0.0")
BACKEND_PORT = int(os.getenv("BACKEND_PORT", "8000"))
