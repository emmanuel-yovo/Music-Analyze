from pydantic import BaseModel
from typing import List, Optional

class ChordSegment(BaseModel):
    start: float
    end: float
    chord: str
    confidence: float

class Measure(BaseModel):
    number: int
    start: float
    end: float
    chords: List[ChordSegment] = []

class KeyChange(BaseModel):
    start: float
    end: float
    key: str
    confidence: float

class Section(BaseModel):
    name: str
    start: float
    end: float

class KeyCandidate(BaseModel):
    key: str
    score: float

class AnalysisResult(BaseModel):
    key: str
    root: str
    mode: str
    confidence: float
    scale: List[str]
    tempo: int
    duration: float
    time_signature: str
    time_signature_confidence: str
    beats: List[float]
    downbeats: List[float]
    measures: List[Measure]
    chords: List[ChordSegment]
    sections: List[Section] = []
    key_changes: List[KeyChange] = []
    key_candidates: List[KeyCandidate] = []
