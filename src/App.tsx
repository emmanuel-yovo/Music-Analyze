/** 
 * @license 
 * SPDX-License-Identifier: Apache-2.0 
 */
import { useState } from "react";
import { MainLayout } from "./components/layout/MainLayout";
import { Dashboard } from "./pages/Dashboard";
import { Analysis, PlayerState } from "./pages/Analysis";
import { About } from "./pages/About";
import { Theme } from "./pages/Theme";
import { History } from "./pages/History";
import { Settings } from "./pages/Settings";
import { useFileUpload } from "./hooks/useFileUpload";
import { useAnalysis } from "./hooks/useAnalysis";
import { useAuth } from "./contexts/AuthContext";
import { LoginScreen } from "./components/auth/LoginScreen";

export type ViewState = 'dashboard' | 'analysis' | 'history' | 'settings' | 'about' | 'theme';

export default function App() {
  const { currentUser } = useAuth();
  
  const fileState = useFileUpload();
  const analysisState = useAnalysis();
  
  const [view, setView] = useState<ViewState>('dashboard');
  const [playerState, setPlayerState] = useState<PlayerState | null>(null);

  const handleAnalysisComplete = () => {
    setView('analysis');
  };

  const handleBackToDashboard = () => {
    setView('dashboard');
    fileState.resetUpload();
    analysisState.resetAnalysis();
  };

  const handleHistorySelect = (item: any) => {
    analysisState.setResult(item.analysisData || item);
    fileState.loadFromHistory(item.name);
    setView('analysis');
  };

  // Force login
  if (!currentUser) {
    return <LoginScreen />;
  }

  return (
    <MainLayout 
      fileName={fileState.selectedFile?.name}
      currentView={view}
      onNavigate={setView}
      playerState={view === 'analysis' ? playerState : null}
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
          onPlayerState={setPlayerState}
        />
      )}
      {view === 'history' && <History onSelectHistory={handleHistorySelect} />}
      {view === 'settings' && <Settings />}
      {view === 'about' && <About />}
      {view === 'theme' && <Theme />}
    </MainLayout>
  );
}
