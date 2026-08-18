import pytest
from backend.analysis.harmonic_utils import get_scale, relative_minor, relative_major, get_diatonic_chords, is_diatonic

def test_get_scale():
    c_major = get_scale("C", "major")
    assert c_major == ["C", "D", "E", "F", "G", "A", "B"]
    
    a_minor = get_scale("A", "minor")
    assert a_minor == ["A", "B", "C", "D", "E", "F", "G"]
    
def test_relative():
    assert relative_minor("C") == "A"
    assert relative_major("A") == "C"
    assert relative_minor("E") == "C#"
    assert relative_major("C#") == "E"
    
def test_diatonic_chords():
    c_major_chords = get_diatonic_chords("C", "major")
    assert c_major_chords == ["C", "Dm", "Em", "F", "G", "Am", "Bdim"]
    
    a_minor_chords = get_diatonic_chords("A", "minor")
    assert a_minor_chords == ["Am", "Bdim", "C", "Dm", "Em", "F", "G"]
    
def test_is_diatonic():
    assert is_diatonic("C", "C", "major") is True
    assert is_diatonic("F", "C", "major") is True
    assert is_diatonic("F#m", "C", "major") is False
