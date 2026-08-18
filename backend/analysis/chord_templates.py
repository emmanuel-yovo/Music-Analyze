import numpy as np
from backend.analysis.harmonic_utils import NOTES

def build_chord_templates():
    """
    Builds templates for various chord types by rotating the base profile.
    Returns a dictionary of chord name to 12-dimensional vector.
    """
    templates = {}
    
    # Define base intervals in semitones from root
    base_intervals = {
        "Major": [0, 4, 7],
        "Minor": [0, 3, 7],
        "7": [0, 4, 7, 10],
        "m7": [0, 3, 7, 10],
        "maj7": [0, 4, 7, 11],
        "sus2": [0, 2, 7],
        "sus4": [0, 5, 7],
        "dim": [0, 3, 6]
    }
    
    for root_idx, root in enumerate(NOTES):
        for type_name, intervals in base_intervals.items():
            profile = np.zeros(12)
            
            # Add fundamentals
            for interval in intervals:
                profile[(root_idx + interval) % 12] = 1.0
                
            # L2 Normalization
            norm = np.linalg.norm(profile)
            if norm > 0:
                profile = profile / norm
                
            # Format name
            if type_name == "Major":
                name = root
            elif type_name == "Minor":
                name = f"{root}m"
            else:
                name = f"{root}{type_name}"
                
            templates[name] = profile
            
    return templates

CHORD_TEMPLATES = build_chord_templates()
