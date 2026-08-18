import numpy as np

NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]

def get_note_index(note: str) -> int:
    return NOTES.index(note)

def get_scale(root: str, mode: str):
    root_idx = get_note_index(root)
    if mode == "major":
        intervals = [0, 2, 4, 5, 7, 9, 11]
    else:
        intervals = [0, 2, 3, 5, 7, 8, 10]
    return [NOTES[(root_idx + i) % 12] for i in intervals]

def relative_minor(root: str) -> str:
    root_idx = get_note_index(root)
    return NOTES[(root_idx - 3) % 12]

def relative_major(root: str) -> str:
    root_idx = get_note_index(root)
    return NOTES[(root_idx + 3) % 12]

def get_diatonic_chords(root: str, mode: str):
    # Returns list of basic chords (triads) in the key
    scale = get_scale(root, mode)
    chords = []
    if mode == "major":
        # I, ii, iii, IV, V, vi, viio
        chords = [
            scale[0], f"{scale[1]}m", f"{scale[2]}m", scale[3], scale[4], f"{scale[5]}m", f"{scale[6]}dim"
        ]
    else:
        # i, iio, III, iv, v, VI, VII
        chords = [
            f"{scale[0]}m", f"{scale[1]}dim", scale[2], f"{scale[3]}m", f"{scale[4]}m", scale[5], scale[6]
        ]
    return chords

def is_diatonic(chord: str, key_root: str, key_mode: str) -> bool:
    diatonic = get_diatonic_chords(key_root, key_mode)
    return chord in diatonic
