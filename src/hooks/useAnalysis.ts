import { useState, useRef, useCallback } from 'react';
import { analyzeAudio } from '../api/analysisApi';
import { validateAnalysisResult } from '../utils/validateAnalysisResult';
import { mockAnalysis } from '../data/mockAnalysis';
import { generateMockBeats } from '../utils/generateMockBeats';
import { generateMockMeasures } from '../utils/generateMockMeasures';
import { getErrorMessage } from '../utils/apiError';
import { saveAnalysisToHistory } from '../api/db';
import { auth } from '../firebase';

export type AnalysisStatus = 'idle' | 'analyzing' | 'success' | 'error';

export function useAnalysis() {
  const [status, setStatus] = useState<AnalysisStatus>('idle');
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const abortControllerRef = useRef<AbortController | null>(null);
  const demoTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const analyze = async (file: File | null, isDemo: boolean = false) => {
    setStatus('analyzing');
    setError(null);
    setResult(null);

    if (isDemo) {
      abortControllerRef.current = new AbortController();
      
      demoTimeoutRef.current = setTimeout(() => {
        if (abortControllerRef.current?.signal.aborted) return;
        
        const beats = generateMockBeats(mockAnalysis.duration, mockAnalysis.tempo);
        const measures = generateMockMeasures(beats, 4);
        
        setResult({
            ...mockAnalysis,
            beats,
            measures
        });
        setStatus('success');
      }, 3000);
      return;
    }

    if (!file) {
      setError("Aucun fichier sélectionné.");
      setStatus('error');
      return;
    }

    abortControllerRef.current = new AbortController();

    try {
      const data = await analyzeAudio(file, abortControllerRef.current.signal);
      
      if (!validateAnalysisResult(data)) {
        throw new Error("Les résultats reçus sont incomplets. Veuillez relancer l'analyse.");
      }
      
      // Normalize measures to match frontend expected structure
      if (data.measures && data.measures.length > 0 && !data.measures[0].id) {
        data.measures = data.measures.map((m: any) => ({
          id: `M${m.number}`,
          time: m.start,
          ...m
        }));
      }
      
      setResult(data);
      setStatus('success');
      
      // Save to Firestore if user is logged in
      if (auth.currentUser) {
        saveAnalysisToHistory(auth.currentUser.uid, file.name, data).catch(err => {
          console.error("Firebase save error:", err);
          alert("Erreur lors de la sauvegarde dans l'historique : " + err.message);
        });
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setStatus('idle');
        return;
      }
      
      setError(getErrorMessage(err));
      setStatus('error');
    }
  };

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (demoTimeoutRef.current) {
      clearTimeout(demoTimeoutRef.current);
    }
    setStatus('idle');
    setError(null);
  }, []);

  const resetAnalysis = useCallback(() => {
    cancel();
    setStatus('idle');
    setResult(null);
    setError(null);
  }, [cancel]);

  const clearError = () => setError(null);

  return {
    analyze,
    cancel,
    status,
    result,
    error,
    resetAnalysis,
    clearError,
    setResult
  };
}
