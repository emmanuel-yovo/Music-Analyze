import { useState, useCallback, useMemo, useEffect } from "react";
import WaveSurfer from "wavesurfer.js";
import { Waveform } from "../components/waveform/Waveform";
import { WaveformZoom } from "../components/waveform/WaveformZoom";
import { FileState } from "../hooks/useFileUpload";
import { ResultsHeader } from "../components/analysis/ResultsHeader";
import { AnalysisSummary } from "../components/analysis/AnalysisSummary";
import { TimelineFilters, TimelineLayerState } from "../components/analysis/TimelineFilters";
import { BeatTimeline } from "../components/analysis/BeatTimeline";
import { MeasureTimeline } from "../components/analysis/MeasureTimeline";
import { ChordTimeline } from "../components/chords/ChordTimeline";
import { SectionTimeline } from "../components/analysis/SectionTimeline";
import { ChordLegend } from "../components/chords/ChordLegend";
import { DemoBadge } from "../components/common/DemoBadge";
import { GlobalCursor } from "../components/analysis/GlobalCursor";

export interface PlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  speed: number;
  isLooping: boolean;
  onPlayPause: () => void;
  onSkipBack: () => void;
  onSkipForward: () => void;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
  onSpeedChange: (s: number) => void;
  onToggleLoop: () => void;
}

interface AnalysisProps {
  fileState: {
    selectedFile: FileState | File | null;
    audioUrl: string | null;
  };
  analysisData: any;
  onBack: () => void;
  onPlayerState?: (state: PlayerState | null) => void;
}

export function Analysis({ fileState, analysisData, onBack, onPlayerState }: AnalysisProps) {
  const { selectedFile, audioUrl } = fileState;
  
  const [ws, setWs] = useState<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [isLooping, setIsLooping] = useState(false);
  const [zoom, setZoom] = useState(50);

  const [visibleLayers, setVisibleLayers] = useState<TimelineLayerState>({
    sections: true,
    measures: true,
    beats: true,
    chords: true,
  });

  const currentDuration = duration > 0 ? duration : analysisData?.duration || 0;
  const beats = useMemo(() => analysisData?.beats || [], [analysisData]);
  const measures = useMemo(() => analysisData?.measures || [], [analysisData]);
  const chords = useMemo(() => analysisData?.chords || [], [analysisData]);
  const sections = useMemo(() => analysisData?.sections || [], [analysisData]);

  const handleReady = useCallback((waveSurferInstance: WaveSurfer, totalDuration: number) => {
    setWs(waveSurferInstance);
    setDuration(totalDuration);
    
    waveSurferInstance.setVolume(isMuted ? 0 : volume);
    waveSurferInstance.setPlaybackRate(speed);
    waveSurferInstance.zoom(zoom);
  }, [isMuted, volume, speed, zoom]);

  const togglePlayPause = useCallback(() => {
    if (ws) ws.playPause();
  }, [ws]);

  const handleSeek = useCallback((time: number) => {
    if (ws) ws.setTime(Math.max(0, Math.min(time, duration)));
  }, [ws, duration]);

  const handleSkipBack = useCallback(() => {
    if (ws) handleSeek(ws.getCurrentTime() - 5);
  }, [ws, handleSeek]);

  const handleSkipForward = useCallback(() => {
    if (ws) handleSeek(ws.getCurrentTime() + 5);
  }, [ws, handleSeek]);



  const handleVolumeChange = useCallback((newVolume: number) => {
    setVolume(newVolume);
    if (ws) ws.setVolume(isMuted ? 0 : newVolume);
  }, [ws, isMuted]);

  const toggleMute = useCallback(() => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    if (ws) ws.setVolume(newMuted ? 0 : volume);
  }, [ws, isMuted, volume]);

  const handleSpeedChange = useCallback((newSpeed: number) => {
    setSpeed(newSpeed);
    if (ws) ws.setPlaybackRate(newSpeed);
  }, [ws]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          togglePlayPause();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          handleSkipBack();
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleSkipForward();
          break;
        case 'KeyM':
          e.preventDefault();
          toggleMute();
          break;
        case 'Digit1':
        case 'Numpad1':
          e.preventDefault();
          handleSpeedChange(1);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlayPause, handleSkipBack, handleSkipForward, toggleMute, handleSpeedChange]);

  const handleZoomChange = useCallback((newZoom: number) => {
    setZoom(newZoom);
    if (ws) {
      ws.zoom(newZoom);
    }
  }, [ws]);

  const handleFinish = useCallback(() => {
    if (isLooping && ws) {
      ws.play();
    } else {
      setIsPlaying(false);
    }
  }, [isLooping, ws]);

  // Report player state to parent for global player bar
  useEffect(() => {
    if (onPlayerState) {
      onPlayerState({
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        speed,
        isLooping,
        onPlayPause: togglePlayPause,
        onSkipBack: handleSkipBack,
        onSkipForward: handleSkipForward,
        onVolumeChange: handleVolumeChange,
        onToggleMute: toggleMute,
        onSpeedChange: handleSpeedChange,
        onToggleLoop: () => setIsLooping(prev => !prev),
      });
    }
    return () => {
      if (onPlayerState) onPlayerState(null);
    };
  }, [isPlaying, currentTime, duration, volume, isMuted, speed, isLooping,
      togglePlayPause, handleSkipBack, handleSkipForward, handleVolumeChange,
      toggleMute, handleSpeedChange, onPlayerState]);

  if (!selectedFile || !analysisData) {
    return null;
  }

  const fileName = selectedFile instanceof File ? selectedFile.name : (selectedFile as any).name;
  const isDemo = (selectedFile as any).isDemo || false;

  return (
    <div className="flex flex-col h-full bg-background relative">
      <div className="flex-1 p-4 md:p-8 overflow-y-auto pb-32">
        
        {isDemo && <DemoBadge />}
        <ResultsHeader 
          fileName={fileName}
          data={analysisData}
          onNewFile={onBack}
        />

        <AnalysisSummary data={analysisData} duration={currentDuration} />



        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col mb-4">
          <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-surface/50">
            <h3 className="text-sm font-bold text-text-main hidden sm:block">Visualisation Structurelle & Harmonique</h3>
            <div className="flex items-center justify-end gap-4 w-full sm:w-auto">
              <TimelineFilters visibleLayers={visibleLayers} setVisibleLayers={setVisibleLayers} />
              <WaveformZoom zoom={zoom} onZoomChange={handleZoomChange} />
            </div>
          </div>
          
          <div className="p-4 sm:p-6 pb-6 relative group">
            <GlobalCursor 
              currentTime={currentTime} 
              duration={duration || currentDuration} 
              ws={ws} 
            />
            {audioUrl ? (
              <Waveform 
                audioUrl={audioUrl}
                onReady={handleReady}
                onTimeUpdate={setCurrentTime}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onFinish={handleFinish}
              />
            ) : (
              <div className="bg-card border border-border rounded-xl px-4 py-6 shadow-sm flex flex-col items-center justify-center text-text-muted min-h-[180px] mb-2">
                <span className="text-sm mb-1 font-bold">Mode Archive</span>
                <p className="text-xs">Fichier audio non disponible. L'analyse musicale reste affichée.</p>
              </div>
            )}
            
            {visibleLayers.measures && (
              <MeasureTimeline 
                measures={measures}
                currentTime={currentTime}
                duration={duration || currentDuration}
                ws={ws}
              />
            )}
            {visibleLayers.chords && (
              <ChordTimeline
                chords={chords}
                currentTime={currentTime}
                duration={duration || currentDuration}
                ws={ws}
                onSeek={handleSeek}
                tempo={analysisData?.tempo}
                beats={beats}
                downbeats={analysisData?.downbeats || []}
              />
            )}
            {visibleLayers.sections && (
              <SectionTimeline 
                sections={sections}
                currentTime={currentTime}
                duration={duration || currentDuration}
                ws={ws}
                onSeek={handleSeek}
              />
            )}
            {visibleLayers.beats && (
              <BeatTimeline 
                beats={beats}
                downbeats={analysisData?.downbeats || []}
                currentTime={currentTime}
                duration={duration || currentDuration}
                ws={ws}
              />
            )}
            
            <ChordLegend />
          </div>
        </div>
        
      </div>
    </div>
  );
}
