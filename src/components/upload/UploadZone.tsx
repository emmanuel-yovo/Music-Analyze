import React, { useRef, useState } from "react";
import { FileAudio, Music, Upload, X } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../../lib/utils";
import { FileState } from "../../hooks/useFileUpload";

interface UploadZoneProps {
  selectedFile: FileState | File | null;
  onFileSelect: (file: File) => void;
  onReset: () => void;
  onAnalyze: () => void;
}

export function UploadZone({ selectedFile, onFileSelect, onReset, onAnalyze }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  const formatSize = (bytes: number) => {
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  if (selectedFile) {
    return (
      <div className="w-full max-w-3xl bg-card border border-border rounded-2xl shadow-sm p-10 flex flex-col space-y-10">
        <h2 className="text-xl font-semibold text-text-main text-center">
          Fichier sélectionné
        </h2>
        
        <div className="flex flex-col sm:flex-row items-center justify-between bg-surface border border-border rounded-xl p-6 gap-4">
          <div className="flex items-center gap-5 w-full sm:w-auto">
            <div className="bg-white/10 text-white p-4 rounded-xl shrink-0">
              <FileAudio size={28} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-text-main text-base truncate">
                {selectedFile.name}
              </p>
              <p className="text-sm text-text-muted mt-1">
                {formatSize(selectedFile.size)}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 shrink-0">
            <button 
              onClick={onReset}
              className="px-4 py-2 text-sm font-medium text-text-muted hover:text-text-main transition-colors border border-transparent hover:border-border rounded-lg"
            >
              Changer
            </button>
            <button 
              onClick={onReset}
              className="p-2 text-text-muted hover:text-red-400 transition-colors rounded-lg hover:bg-surface border border-transparent hover:border-red-400/20"
              aria-label="Supprimer le fichier"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex justify-center pt-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onAnalyze}
            className="bg-accent hover:bg-accent/90 text-black font-semibold px-10 py-3.5 rounded-xl transition-colors shadow-sm text-base"
          >
            Analyser le morceau
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "w-full max-w-3xl bg-card border border-dashed rounded-2xl shadow-sm p-6 sm:p-12 flex flex-col items-center justify-center text-center space-y-8 transition-colors duration-200",
        isDragging 
          ? "border-accent bg-accent/5 shadow-[0_0_30px_rgba(255,255,255,0.03)]" 
          : "border-border hover:border-border/80 hover:bg-surface/50"
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input 
        type="file" 
        ref={inputRef}
        onChange={handleFileInput}
        className="hidden" 
        accept="audio/mpeg,audio/wav,audio/x-wav,.mp3,.wav"
        aria-label="Sélectionner un fichier audio"
      />
      
      <div className={cn(
        "w-24 h-24 rounded-full border flex items-center justify-center mb-2 transition-colors duration-200",
        isDragging ? "bg-accent/20 border-accent/30 text-accent" : "bg-surface border-border text-text-muted"
      )}>
        <Music size={48} strokeWidth={1.5} className={isDragging ? "text-accent" : ""} />
      </div>
      
      <div className="space-y-3">
        <h2 className="text-2xl font-semibold text-text-main">
          Analysez votre morceau
        </h2>
        <p className="text-text-muted text-base max-w-sm mx-auto">
          Déposez votre fichier audio ici<br/>ou cliquez pour le sélectionner
        </p>
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => inputRef.current?.click()}
        className="mt-6 bg-surface hover:bg-border text-text-main border border-border font-medium px-8 py-3.5 rounded-xl transition-colors flex items-center gap-3 text-base shadow-sm"
      >
        <Upload size={20} />
        Sélectionner un fichier
      </motion.button>

      <div className="text-xs font-medium text-text-muted/70 tracking-widest uppercase mt-4">
        MP3 • WAV
      </div>
    </div>
  );
}
