import { useEffect } from "react";
import { motion } from "motion/react";
import { UploadZone } from "../components/upload/UploadZone";
import { AnalysisProgress } from "../components/analysis/AnalysisProgress";
import { DemoButton } from "../components/upload/DemoButton";
import { ErrorMessage } from "../components/common/ErrorMessage";

interface DashboardProps {
  fileState: any;
  analysisState: any;
  onAnalysisComplete: () => void;
}

export function Dashboard({ fileState, analysisState, onAnalysisComplete }: DashboardProps) {
  const { 
    selectedFile, 
    handleFileSelect, 
    resetUpload, 
    loadDemo, 
    error: fileError,
    clearError: clearFileError
  } = fileState;

  const {
    analyze,
    cancel,
    status: analysisStatus,
    error: analysisError,
    clearError: clearAnalysisError
  } = analysisState;

  useEffect(() => {
    if (analysisStatus === 'success') {
      onAnalysisComplete();
    }
  }, [analysisStatus, onAnalysisComplete]);

  const handleAnalyze = () => {
    const isDemo = selectedFile?.isDemo || false;
    analyze(selectedFile, isDemo);
  };

  const handleRetry = () => {
    handleClearError();
    handleAnalyze();
  };

  const hasError = fileError || analysisError;
  const activeError = analysisError || fileError;

  const handleClearError = () => {
    if (fileError) clearFileError();
    if (analysisError) clearAnalysisError();
  };

  const fileName = selectedFile instanceof File ? selectedFile.name : selectedFile?.name || "Fichier audio";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 md:p-10 max-w-5xl mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-140px)]"
    >
      <div className="text-center space-y-4 mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-text-main">
          Analysez votre musique
        </h1>
        <p className="text-text-muted text-lg max-w-2xl mx-auto">
          Importez un morceau pour découvrir automatiquement sa tonalité,
          son tempo et ses accords.
        </p>
      </div>

      <div className="w-full flex justify-center min-h-[72px] mb-4">
         {hasError && (
           <ErrorMessage 
            message={activeError} 
            onClose={handleClearError} 
            onRetry={analysisError ? handleRetry : undefined}
          />
        )}
      </div>

      {analysisStatus === 'analyzing' ? (
        <AnalysisProgress filename={fileName} onCancel={cancel} />
      ) : (
        <UploadZone 
          selectedFile={selectedFile}
          onFileSelect={handleFileSelect}
          onReset={() => {
            resetUpload();
            if (analysisError) clearAnalysisError();
          }}
          onAnalyze={handleAnalyze}
        />
      )}

      {!selectedFile && analysisStatus !== 'analyzing' && (
        <DemoButton onLoadDemo={loadDemo} />
      )}
    </motion.div>
  );
}
