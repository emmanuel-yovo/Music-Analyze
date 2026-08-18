import librosa
import numpy as np
from sklearn.cluster import KMeans

def detect_sections(y_harmonic, sr, beats, duration):
    if len(beats) < 10:
        return [{"name": "Section A", "start": 0.0, "end": duration}]
        
    try:
        # Use MFCCs for structural segmentation (timbre/harmony)
        mfcc = librosa.feature.mfcc(y=y_harmonic, sr=sr, n_mfcc=13)
        
        # Beat-synchronous MFCC
        beat_frames = librosa.time_to_frames(beats, sr=sr)
        # Ensure we don't exceed mfcc shape
        beat_frames = [b for b in beat_frames if b < mfcc.shape[1]]
        if len(beat_frames) < 10:
             return [{"name": "Section A", "start": 0.0, "end": duration}]
             
        sync_mfcc = librosa.util.sync(mfcc, beat_frames)
        
        # We group beats into windows of 8 beats (typical 2-measure phrase)
        window_size = 8
        if sync_mfcc.shape[1] < window_size * 2:
             return [{"name": "Section A", "start": 0.0, "end": duration}]
             
        features = []
        feature_times = []
        for i in range(0, sync_mfcc.shape[1] - window_size, window_size):
            window = sync_mfcc[:, i:i+window_size]
            features.append(np.mean(window, axis=1))
            feature_times.append(beats[i])
            
        features = np.array(features)
        
        # Cluster into 3-4 structural parts (A, B, C)
        n_clusters = min(4, max(2, len(features) // 5))
        kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        labels = kmeans.fit_predict(features)
        
        # Build segments
        sections = []
        labels_map = {0: "Section A", 1: "Section B", 2: "Section C", 3: "Section D"}
        
        current_label = labels[0]
        start_time = 0.0
        
        for i in range(1, len(labels)):
            if labels[i] != current_label:
                sections.append({
                    "name": labels_map[current_label],
                    "start": round(start_time, 3),
                    "end": round(feature_times[i], 3)
                })
                current_label = labels[i]
                start_time = feature_times[i]
                
        # Last segment
        sections.append({
            "name": labels_map[current_label],
            "start": round(start_time, 3),
            "end": round(duration, 3)
        })
        
        # Merge very short sections (less than 10 seconds) into neighbors if possible
        merged = []
        for s in sections:
            if not merged:
                merged.append(s)
            else:
                if s["name"] == merged[-1]["name"]:
                    merged[-1]["end"] = s["end"]
                else:
                    merged.append(s)
                    
        return merged
        
    except Exception as e:
        print(f"Error in section detection: {e}")
        return [{"name": "Section A", "start": 0.0, "end": duration}]
