import scipy.signal
# Monkey patch for scipy 1.13.0 + librosa 0.10.1 issue
if not hasattr(scipy.signal, 'hann') and hasattr(scipy.signal.windows, 'hann'):
    scipy.signal.hann = scipy.signal.windows.hann

import librosa
import numpy as np

def detect_time_signature_and_downbeats(y_percussive, sr, beats, duration):
    """
    Very naive time signature and downbeat estimation based on onset envelope energy at beats.
    Returns: time_signature, confidence_string, downbeats
    """
    if len(beats) < 8:
        return "4/4", "faible", [beats[i] for i in range(0, len(beats), 4)]
        
    onset_env = librosa.onset.onset_strength(y=y_percussive, sr=sr)
    
    # Get average energy around each beat
    beat_energies = []
    for b in beats:
        frame = librosa.time_to_frames(b, sr=sr)
        # sum energy in a small window around the beat
        start_f = max(0, frame - 2)
        end_f = min(len(onset_env), frame + 3)
        beat_energies.append(np.sum(onset_env[start_f:end_f]))
        
    beat_energies = np.array(beat_energies)
    
    # Test periodicity of 3 vs 4
    score_4 = 0
    score_3 = 0
    
    # Check average energy of every 4th beat vs others
    for offset in range(4):
        avg = np.mean(beat_energies[offset::4])
        if avg > score_4:
            score_4 = avg
            
    for offset in range(3):
        avg = np.mean(beat_energies[offset::3])
        if avg > score_3:
            score_3 = avg

    # Very naive comparison
    ts = "4/4"
    conf = "faible"
    period = 4
    
    if score_4 > score_3 * 1.1:
        ts = "4/4"
        conf = "moyenne" if score_4 > score_3 * 1.2 else "faible"
        period = 4
    elif score_3 > score_4 * 1.1:
        ts = "3/4"
        conf = "moyenne" if score_3 > score_4 * 1.2 else "faible"
        period = 3
        
    # Find the best offset for downbeats (the one with max energy)
    best_offset = 0
    best_avg = 0
    for offset in range(period):
        avg = np.mean(beat_energies[offset::period])
        if avg > best_avg:
            best_avg = avg
            best_offset = offset
            
    downbeats = [beats[i] for i in range(best_offset, len(beats), period)]
    
    return ts, conf, downbeats

def detect_tempo(y_percussive, sr, duration):
    # Use onset envelope for better tempo detection
    onset_env = librosa.onset.onset_strength(y=y_percussive, sr=sr)
    
    # beat_track
    tempo, beat_frames = librosa.beat.beat_track(onset_envelope=onset_env, sr=sr)
    beat_times = librosa.frames_to_time(beat_frames, sr=sr)
    
    if isinstance(tempo, (list, tuple, np.ndarray)):
        tempo = float(tempo[0])
    else:
        tempo = float(tempo)
        
    # Heuristic to avoid extreme tempos
    if tempo < 60:
        tempo *= 2
        _, beat_frames = librosa.beat.beat_track(onset_envelope=onset_env, sr=sr, start_bpm=tempo)
        beat_times = librosa.frames_to_time(beat_frames, sr=sr)
    elif tempo > 180:
        tempo /= 2
        _, beat_frames = librosa.beat.beat_track(onset_envelope=onset_env, sr=sr, start_bpm=tempo)
        beat_times = librosa.frames_to_time(beat_frames, sr=sr)
        
    valid_beats = []
    last_t = -1.0
    for t in beat_times:
        t = float(t)
        # Ensure monotonicity and strictly increasing
        if t > last_t + 0.1 and t <= duration:
            valid_beats.append(round(t, 3))
            last_t = t
            
    # Check monotonicity
    assert all(valid_beats[i] < valid_beats[i + 1] for i in range(len(valid_beats) - 1))
    
    ts, ts_conf, downbeats = detect_time_signature_and_downbeats(y_percussive, sr, valid_beats, duration)
            
    return round(tempo), valid_beats, ts, ts_conf, downbeats
