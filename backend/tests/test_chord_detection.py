import pytest
import numpy as np
import librosa
from backend.analysis.chord_detection import detect_chords
from backend.analysis.tempo_detection import detect_tempo

def test_synchronization():
    sr = 22050
    duration = 5.0
    
    # Generate simple sine wave at 440Hz (A4)
    t = np.linspace(0, duration, int(sr * duration))
    y = np.sin(2 * np.pi * 440 * t)
    
    tempo, beats = detect_tempo(y, sr, duration)
    
    chords = detect_chords(y, sr, beats, duration, key_info={"root": "A", "mode": "major"})
    
    # Verification
    for chord in chords:
        assert chord["start"] >= 0
        assert chord["end"] <= duration + 0.1 # Slight tolerance
        assert chord["start"] < chord["end"]
