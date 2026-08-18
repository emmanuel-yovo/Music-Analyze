import logging
import time
from fastapi import FastAPI, UploadFile, File, Request, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
import uvicorn
import os

from backend.utils.file_utils import validate_and_save_file, cleanup_file
from backend.analysis.analyzer import analyze_audio
from backend.models.analysis_result import AnalysisResult

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Music Analyzer API",
    description="API d'analyse musicale",
    version="1.0.0"
)

FRONTEND_URLS = os.getenv("FRONTEND_URL", "http://localhost:5173").split(",")

# Sécurité & Headers Middleware
class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response

app.add_middleware(SecurityHeadersMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[url.strip() for url in FRONTEND_URLS if url.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rate Limiting simple en mémoire
RATE_LIMIT_STORE = {}
RATE_LIMIT_REQUESTS = 10
RATE_LIMIT_WINDOW = 60 # seconds

def check_rate_limit(client_ip: str):
    now = time.time()
    if client_ip not in RATE_LIMIT_STORE:
        RATE_LIMIT_STORE[client_ip] = []
    
    # Clean up old requests
    RATE_LIMIT_STORE[client_ip] = [t for t in RATE_LIMIT_STORE[client_ip] if now - t < RATE_LIMIT_WINDOW]
    
    if len(RATE_LIMIT_STORE[client_ip]) >= RATE_LIMIT_REQUESTS:
        raise HTTPException(status_code=429, detail="Trop de requêtes. Veuillez patienter.")
    
    RATE_LIMIT_STORE[client_ip].append(now)

# Error Handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": "API_ERROR",
                "message": str(exc.detail)
            }
        }
    )

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Erreur interne : {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "code": "ANALYSIS_ERROR",
                "message": "L'analyse audio a échoué suite à une erreur interne."
            }
        }
    )

@app.get("/health", summary="Health check")
def health_check():
    return {"status": "ok"}

@app.get("/ready", summary="Readiness check")
def ready_check():
    return {"status": "ready"}

async def handle_analyze(request: Request, file: UploadFile):
    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(client_ip)
    
    temp_path = None
    try:
        temp_path = validate_and_save_file(file)
        result = analyze_audio(temp_path, file.filename)
        return result
    finally:
        cleanup_file(temp_path)

@app.post("/analyze", response_model=AnalysisResult, summary="Analyse audio (Legacy)")
async def analyze_legacy(request: Request, file: UploadFile = File(...)):
    return await handle_analyze(request, file)

@app.post("/api/v1/analyze", response_model=AnalysisResult, summary="Analyse audio v1")
async def analyze_v1(request: Request, file: UploadFile = File(...)):
    return await handle_analyze(request, file)

if __name__ == "__main__":
    port = int(os.getenv("BACKEND_PORT", "8000"))
    host = os.getenv("BACKEND_HOST", "0.0.0.0")
    uvicorn.run("backend.main:app", host=host, port=port)
