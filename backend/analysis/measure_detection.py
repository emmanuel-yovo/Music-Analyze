from backend.models.analysis_result import Measure, ChordSegment
from typing import List, Dict

def build_measures(beats, downbeats, time_signature="4/4", duration=0.0):
    measures = []
    
    if not downbeats:
        return measures
        
    ts_num = int(time_signature.split('/')[0])
    
    # Simple measure generation based on beats and downbeats
    # Find the index of the first downbeat in the beats array
    try:
        first_downbeat_idx = beats.index(downbeats[0])
    except ValueError:
        first_downbeat_idx = 0
        
    # We can just iterate by ts_num from the first downbeat
    # To include the pickup measure (anacrusis), we can start from index 0 to first_downbeat
    measure_num = 1
    
    # Anacrusis (pickup)
    if first_downbeat_idx > 0:
        measures.append({
            "number": measure_num,
            "start": round(beats[0], 3),
            "end": round(beats[first_downbeat_idx], 3),
            "chords": []
        })
        measure_num += 1
        
    for i in range(first_downbeat_idx, len(beats), ts_num):
        start = beats[i]
        if i + ts_num < len(beats):
            end = beats[i + ts_num]
        else:
            if i + 1 < len(beats):
                end = beats[-1] + (beats[-1] - beats[-2]) 
            else:
                end = start + 2.0 
                
        measures.append({
            "number": measure_num,
            "start": round(float(start), 3),
            "end": round(float(end), 3),
            "chords": []
        })
        measure_num += 1
        
    return measures

def map_chords_to_measures(measures_data: List[Dict], chords: List[ChordSegment]) -> List[Measure]:
    # We assign chords to measures based on overlap
    result = []
    
    for m in measures_data:
        m_start = m["start"]
        m_end = m["end"]
        
        m_chords = []
        for c in chords:
            # Check overlap
            # overlap > 0 if (min(end1, end2) - max(start1, start2)) > 0
            overlap = max(0, min(m_end, c.end) - max(m_start, c.start))
            if overlap > 0.05: # At least 50ms overlap
                m_chords.append(c)
                
        result.append(Measure(
            number=m["number"],
            start=m_start,
            end=m_end,
            chords=m_chords
        ))
        
    return result
