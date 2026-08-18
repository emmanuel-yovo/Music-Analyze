import logging
import time
import gc
from backend.analysis.audio_loader import load_audio
from backend.analysis.key_detection import detect_key, detect_key_changes
from backend.analysis.tempo_detection import detect_tempo
from backend.analysis.measure_detection import build_measures, map_chords_to_measures
from backend.analysis.chord_detection import detect_chords
from backend.analysis.section_detection import detect_sections
from backend.models.analysis_result import AnalysisResult, Measure, ChordSegment, Section, KeyChange, KeyCandidate

logger = logging.getLogger(__name__)

def analyze_audio(file_path: str, filename: str) -> AnalysisResult:
    logger.info(f"Début de l'analyse pour : {filename}")
    t0 = time.time()
    
    y, y_harmonic, y_percussive, sr, duration = load_audio(file_path)
    t_audio = time.time()
    logger.info(f"Chargement et Preprocessing audio: {t_audio - t0:.2f}s (Durée du morceau: {duration:.2f}s)")
    
    key_info = detect_key(y_harmonic, sr)
    key_changes_data = detect_key_changes(y_harmonic, sr, duration, key_info)
    key_changes = [KeyChange(**k) for k in key_changes_data]
    key_candidates = [KeyCandidate(**k) for k in key_info["candidates"]]
    t_key = time.time()
    logger.info(f"Détection Tonalité: {t_key - t_audio:.2f}s (Trouvé: {key_info['key']})")
    
    tempo, beats, ts, ts_conf, downbeats = detect_tempo(y_percussive, sr, duration)
    t_tempo = time.time()
    logger.info(f"Détection Tempo & Beats: {t_tempo - t_key:.2f}s (Tempo: {tempo} BPM, Signature: {ts})")
    
    measures_data = build_measures(beats, downbeats, time_signature=ts, duration=duration)
    
    chords_data = detect_chords(y_harmonic, sr, beats, duration, key_info=key_info)
    chords = [ChordSegment(**c) for c in chords_data]
    measures = map_chords_to_measures(measures_data, chords)
    t_chords = time.time()
    logger.info(f"Détection Accords: {t_chords - t_tempo:.2f}s (Trouvés: {len(chords)})")
    
    sections_data = detect_sections(y_harmonic, sr, beats, duration)
    sections = [Section(**s) for s in sections_data]
    t_sections = time.time()
    logger.info(f"Détection Structure: {t_sections - t_chords:.2f}s (Trouvées: {len(sections)})")
    
    total_time = t_sections - t0
    logger.info(f"Analyse globale terminée en {total_time:.2f}s")
    
    # Force garbage collection to free memory holding large numpy arrays
    del y, y_harmonic, y_percussive
    gc.collect()
    
    return AnalysisResult(
        key=key_info["key"],
        root=key_info["root"],
        mode=key_info["mode"],
        confidence=key_info["confidence"],
        scale=key_info["scale"],
        tempo=tempo,
        duration=round(duration, 3),
        time_signature=ts,
        time_signature_confidence=ts_conf,
        beats=beats,
        downbeats=downbeats,
        measures=measures,
        chords=chords,
        sections=sections,
        key_changes=key_changes,
        key_candidates=key_candidates
    )
