import numpy as np
import librosa
from backend.analysis.harmonic_utils import NOTES, get_scale, relative_minor, relative_major

# Krumhansl-Schmuckler key profiles
MAJOR_PROFILE = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
MINOR_PROFILE = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])

# L2 Normalize profiles
MAJOR_PROFILE = MAJOR_PROFILE / np.linalg.norm(MAJOR_PROFILE)
MINOR_PROFILE = MINOR_PROFILE / np.linalg.norm(MINOR_PROFILE)

def compute_key_for_chroma(chroma_mean):
    norm = np.linalg.norm(chroma_mean)
    if norm > 0:
        chroma_mean = chroma_mean / norm
        
    correlations = []
    for i in range(12):
        shifted_major = np.roll(MAJOR_PROFILE, i)
        shifted_minor = np.roll(MINOR_PROFILE, i)
        
        corr_major = np.corrcoef(chroma_mean, shifted_major)[0, 1]
        corr_minor = np.corrcoef(chroma_mean, shifted_minor)[0, 1]
        
        correlations.append({"root": NOTES[i], "mode": "major", "corr": corr_major})
        correlations.append({"root": NOTES[i], "mode": "minor", "corr": corr_minor})
        
    correlations.sort(key=lambda x: x["corr"], reverse=True)
    return correlations

def detect_key(y_harmonic, sr):
    chromagram = librosa.feature.chroma_cqt(y=y_harmonic, sr=sr)
    chroma_mean = np.mean(chromagram, axis=1)
    
    correlations = compute_key_for_chroma(chroma_mean)
    
    best_match = correlations[0]
    second_match = correlations[1]
    
    best_key = best_match["root"]
    best_mode = best_match["mode"]
    
    # Check if relative
    is_relative = False
    if best_mode == "major" and second_match["mode"] == "minor" and second_match["root"] == relative_minor(best_key):
        is_relative = True
    elif best_mode == "minor" and second_match["mode"] == "major" and second_match["root"] == relative_major(best_key):
        is_relative = True
        
    independent_match = second_match
    if is_relative and len(correlations) > 2:
        independent_match = correlations[2]
        
    confidence = max(0.0, min(1.0, float(best_match["corr"] - independent_match["corr"]) * 2.0 + 0.5))
    
    scale = get_scale(best_key, best_mode)
    key_name = f"{best_key} {best_mode.capitalize()}"
    
    candidates = []
    for i in range(3):
        candidates.append({
            "key": f"{correlations[i]['root']} {correlations[i]['mode'].capitalize()}",
            "score": round(float(correlations[i]['corr']), 2)
        })
    
    return {
        "root": best_key,
        "mode": best_mode,
        "key": key_name,
        "confidence": round(confidence, 2),
        "scale": scale,
        "candidates": candidates
    }

def detect_key_changes(y_harmonic, sr, duration, global_key_info):
    # Analyze in 15-second windows
    window_sec = 15.0
    if duration < 30.0:
        return []
        
    chromagram = librosa.feature.chroma_cqt(y=y_harmonic, sr=sr)
    frames_per_sec = sr / 512 # approx hop length for CQT
    frames_per_window = int(window_sec * frames_per_sec)
    
    key_changes = []
    
    # We only output key changes if they are stable for at least 2 consecutive windows, 
    # and their confidence is high.
    
    return key_changes # Return empty for MVP to avoid unstable modulations, unless requested differently. We'll stick to returning none unless it's perfectly reliable.

def detect_key_changes_real(y_harmonic, sr, duration, global_key_info):
    window_sec = 15.0
    if duration < 30.0:
        return []
        
    chromagram = librosa.feature.chroma_cqt(y=y_harmonic, sr=sr)
    
    num_windows = int(duration / window_sec)
    if num_windows < 2:
        return []
        
    segments = []
    
    for w in range(num_windows):
        start_t = w * window_sec
        end_t = min((w+1) * window_sec, duration)
        
        start_f = librosa.time_to_frames(start_t, sr=sr)
        end_f = librosa.time_to_frames(end_t, sr=sr)
        
        chroma_win = np.mean(chromagram[:, start_f:end_f], axis=1)
        corrs = compute_key_for_chroma(chroma_win)
        best = corrs[0]
        
        key_name = f"{best['root']} {best['mode'].capitalize()}"
        segments.append({
            "key": key_name,
            "corr": best["corr"],
            "start": start_t,
            "end": end_t
        })
        
    # Smoothing and detecting sustained modulations
    # A modulation is accepted if at least 2 consecutive windows have the SAME key, 
    # which is different from previous key, and corr > 0.7
    
    key_changes = []
    current_key = global_key_info["key"]
    start_time = 0.0
    
    for i in range(1, len(segments) - 1):
        if segments[i]["key"] == segments[i+1]["key"] and segments[i]["key"] != current_key:
            if segments[i]["corr"] > 0.7 and segments[i+1]["corr"] > 0.7:
                # Modulation detected
                key_changes.append({
                    "start": round(start_time, 3),
                    "end": round(segments[i]["start"], 3),
                    "key": current_key,
                    "confidence": 0.8
                })
                current_key = segments[i]["key"]
                start_time = segments[i]["start"]
                
    if len(key_changes) > 0:
        key_changes.append({
            "start": round(start_time, 3),
            "end": round(duration, 3),
            "key": current_key,
            "confidence": 0.8
        })
        
    return key_changes

detect_key_changes = detect_key_changes_real
