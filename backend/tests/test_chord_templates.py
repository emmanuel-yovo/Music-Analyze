import pytest
from backend.analysis.chord_templates import CHORD_TEMPLATES

def test_chord_templates_exist():
    assert "C" in CHORD_TEMPLATES
    assert "Am" in CHORD_TEMPLATES
    assert "E" in CHORD_TEMPLATES
    assert "C#m" in CHORD_TEMPLATES
    assert "B7" in CHORD_TEMPLATES
    assert "F#m" in CHORD_TEMPLATES
    assert "Cmaj7" in CHORD_TEMPLATES
    assert "Dsus4" in CHORD_TEMPLATES
    assert "Cdim" in CHORD_TEMPLATES

def test_c_major_profile():
    # C Major -> C(0), E(4), G(7)
    profile = CHORD_TEMPLATES["C"]
    assert profile[0] > 0
    assert profile[4] > 0
    assert profile[7] > 0
    assert profile[1] == 0
    
def test_a_minor_profile():
    # A Minor -> A(9), C(0), E(4)
    profile = CHORD_TEMPLATES["Am"]
    assert profile[9] > 0
    assert profile[0] > 0
    assert profile[4] > 0
    assert profile[1] == 0
