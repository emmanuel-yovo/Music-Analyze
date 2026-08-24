import { useState, useCallback } from 'react';
import { validateAudioFile } from '../utils/fileValidation';

export type FileState = {
  name: string;
  size: number;
  isDemo?: boolean;
};

export function useFileUpload() {
  const [selectedFile, setSelectedFile] = useState<FileState | File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetUpload = useCallback(() => {
    setSelectedFile(null);
    if (audioUrl && !(selectedFile as FileState)?.isDemo) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setError(null);
  }, [audioUrl, selectedFile]);

  const handleFileSelect = useCallback((file: File) => {
    resetUpload();
    const validation = validateAudioFile(file);
    
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setSelectedFile(file);
    setAudioUrl(URL.createObjectURL(file));
  }, [resetUpload]);

  const loadDemo = useCallback(() => {
    resetUpload();
    setSelectedFile({ name: 'demo.mp3', size: 4.2 * 1024 * 1024, isDemo: true });
    setAudioUrl('/demo/demo.mp3');
  }, [resetUpload]);

  const loadFromHistory = useCallback((name: string) => {
    resetUpload();
    setSelectedFile({ name, size: 0 });
    setAudioUrl(null); // We don't have the audio file for history items
  }, [resetUpload]);

  const clearError = useCallback(() => setError(null), []);

  return {
    selectedFile,
    audioUrl,
    error,
    handleFileSelect,
    resetUpload,
    loadDemo,
    loadFromHistory,
    clearError
  };
}
