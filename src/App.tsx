/** 
 * @license 
 * SPDX-License-Identifier: Apache-2.0 
 */
import { useState } from "react";
import { MainLayout } from "./components/layout/MainLayout";
import { Dashboard } from "./pages/Dashboard";
import { Analysis } from "./pages/Analysis";
import { About } from "./pages/About";
import { Theme } from "./pages/Theme";
import { History } from "./pages/History";
import { Settings } from "./pages/Settings";
import { useFileUpload } from "./hooks/useFileUpload";
import { useAnalysis } from "./hooks/useAnalysis";

export type ViewState = 'dashboard' | 'analysis' | 'history' | 'settings' | 'about' | 'theme';

export default function App() {
  const fileState = useFileUpload();
  const analysisState = useAnalysis();
  
  const [view, setView] = useState<ViewState>('dashboard');

  const handleAnalysisComplete = () => {
    setView('analysis');
  };

  const handleBackToDashboard = () => {
    setView('dashboard');
    fileState.resetUpload();
    analysisState.resetAnalysis();
  };

  return (
    <MainLayout 
      fileName={fileState.selectedFile?.name}
      currentView={view}
      onNavigate={setView}
    >
      {view === 'dashboard' && (
        <Dashboard 
          fileState={fileState} 
          analysisState={analysisState}
          onAnalysisComplete={handleAnalysisComplete}
        />
      )}
      {view === 'analysis' && (
        <Analysis 
          fileState={fileState}
          analysisData={analysisState.result}
          onBack={handleBackToDashboard}
        />
      )}
      {view === 'history' && <History />}
      {view === 'settings' && <Settings />}
      {view === 'about' && <About />}
      {view === 'theme' && <Theme />}
    </MainLayout>
  );
}
