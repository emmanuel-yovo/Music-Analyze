import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { PlayerControls } from "../player/PlayerControls";
import { ViewState } from "../../App";
import { PlayerState } from "../../pages/Analysis";

interface MainLayoutProps {
  children: React.ReactNode;
  fileName?: string | null;
  currentView?: ViewState;
  onNavigate?: (view: ViewState) => void;
  playerState?: PlayerState | null;
}

export function MainLayout({ children, fileName, currentView = 'dashboard', onNavigate, playerState }: MainLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (view: ViewState) => {
    if (onNavigate) onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden text-text-main">
      <div className="flex flex-1 min-h-0">
        <Sidebar 
          isOpen={mobileMenuOpen} 
          setIsOpen={setMobileMenuOpen} 
          activePath={currentView}
          onNavigate={handleNavigate}
        />
        
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          <Header 
            onMenuClick={() => setMobileMenuOpen(true)} 
            fileName={fileName}
            onNavigate={handleNavigate}
          />
          
          <main className="flex-1 overflow-y-auto pt-28 pb-8 h-full">
            {children}
          </main>
        </div>
      </div>
      
      {/* Global player bar - fixed at the very bottom, full width */}
      {playerState && (
        <div className="shrink-0 z-50 shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.5)]">
          <PlayerControls 
            isPlaying={playerState.isPlaying}
            currentTime={playerState.currentTime}
            duration={playerState.duration}
            volume={playerState.volume}
            isMuted={playerState.isMuted}
            speed={playerState.speed}
            isLooping={playerState.isLooping}
            onPlayPause={playerState.onPlayPause}
            onSkipBack={playerState.onSkipBack}
            onSkipForward={playerState.onSkipForward}
            onVolumeChange={playerState.onVolumeChange}
            onToggleMute={playerState.onToggleMute}
            onSpeedChange={playerState.onSpeedChange}
            onToggleLoop={playerState.onToggleLoop}
          />
        </div>
      )}
    </div>
  );
}
