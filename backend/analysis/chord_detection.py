import librosa
import numpy as np
import scipy.signal
from analysis.chord_templates import CHORD_TEMPLATES
from analysis.harmonic_utils import is_diatonic

def detect_chords(y_harmonic, sr, beats, duration, key_info=None):
    if len(beats) < 2:
        return []
        
    # Calculate STFT Chroma
    chromagram = librosa.feature.chroma_stft(y=y_harmonic, sr=sr)
    
    # Temporal smoothing (median filtering on frames)
    # Window size of 9 frames (~200ms depending on hop length)
    kernel_cols = min(9, chromagram.shape[1])
    if kernel_cols % 2 == 0:
        kernel_cols -= 1
    kernel_cols = max(1, kernel_cols)
    chromagram_smooth = scipy.signal.medfilt2d(chromagram, kernel_size=(1, kernel_cols))
    
    # We will segment by beat. (Can also do half-beat if needed, but beat is standard)
    analysis_beats = beats.copy()
    if duration > analysis_beats[-1] + 0.1:
        analysis_beats.append(duration)
        
    segments = []
    
    key_root = key_info["root"] if key_info else None
    key_mode = key_info["mode"] if key_info else None
    
    for i in range(len(analysis_beats) - 1):
        start_t = float(analysis_beats[i])
        end_t = float(analysis_beats[i+1])
        
        start_frame = librosa.time_to_frames(start_t, sr=sr)
        end_frame = librosa.time_to_frames(end_t, sr=sr)
        
        if start_frame >= end_frame:
            continue
            
        chroma_segment = chromagram_smooth[:, start_frame:end_frame]
        chroma_mean = np.mean(chroma_segment, axis=1)
        
        norm = np.linalg.norm(chroma_mean)
        if norm > 0:
            chroma_mean = chroma_mean / norm
            
        # Score against templates
        candidates = []
        for chord_name, template in CHORD_TEMPLATES.items():
            corr = np.corrcoef(chroma_mean, template)[0, 1]
            if np.isnan(corr):
                corr = -1.0
                
            # Diatonic bonus
            if key_root and key_mode:
                if is_diatonic(chord_name, key_root, key_mode):
                    corr += 0.05
                    
            candidates.append({"chord": chord_name, "score": float(corr)})
            
        # Sort candidates
        candidates.sort(key=lambda x: x["score"], reverse=True)
        top_candidates = candidates[:3]
        
        best_chord = top_candidates[0]["chord"]
        best_score = top_candidates[0]["score"]
        second_score = top_candidates[1]["score"]
        
        # Calculate confidence
        confidence = max(0.0, min(1.0, best_score))
        if best_score - second_score < 0.05:
            confidence *= 0.8 # penalize low margin
            
        # If very low score, mark as Unknown/N
        if best_score < 0.3:
            best_chord = "N"
            confidence = 0.0
            
        segments.append({
            "start": round(start_t, 3),
            "end": round(end_t, 3),
            "chord": best_chord,
            "confidence": round(confidence, 2)
        })
        
    # Sequence smoothing (Viterbi-lite / continuity filter)
    # If a chord is flanked by two identical chords, and its confidence is not very high, smooth it.
    for i in range(1, len(segments) - 1):
        prev_chord = segments[i-1]["chord"]
        next_chord = segments[i+1]["chord"]
        curr_chord = segments[i]["chord"]
        
        if prev_chord == next_chord and curr_chord != prev_chord:
            if segments[i]["confidence"] < 0.6:
                segments[i]["chord"] = prev_chord
                segments[i]["confidence"] = round((segments[i-1]["confidence"] + segments[i+1]["confidence"]) / 2, 2)
                
    # Merge consecutive identical chords
    merged_chords = []
    if segments:
        current = segments[0]
        for next_seg in segments[1:]:
            if next_seg["chord"] == current["chord"]:
                current["end"] = next_seg["end"]
                # Average confidence
                current["confidence"] = round((current["confidence"] + next_seg["confidence"]) / 2, 2)
            else:
                merged_chords.append(current)
                current = next_seg
        merged_chords.append(current)
        
    return merged_chords
