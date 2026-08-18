import { useState, useCallback, useMemo } from "react";
import WaveSurfer from "wavesurfer.js";
import { Activity, Disc3 } from "lucide-react";
import { Waveform } from "../components/waveform/Waveform";
import { WaveformZoom } from "../components/waveform/WaveformZoom";
import { PlayerControls } from "../components/player/PlayerControls";
import { FileState } from "../hooks/useFileUpload";
import { ResultsHeader } from "../components/analysis/ResultsHeader";
import { KeyCard } from "../components/analysis/KeyCard";
import { ScaleCard } from "../components/analysis/ScaleCard";
import { TempoCard } from "../components/analysis/TempoCard";
import { DurationCard } from "../components/analysis/DurationCard";
import { StatsCard } from "../components/analysis/StatsCard";
import { BeatTimeline } from "../components/analysis/BeatTimeline";
import { MeasureTimeline } from "../components/analysis/MeasureTimeline";
import { ChordTimeline } from "../components/chords/ChordTimeline";
import { SectionTimeline } from "../components/analysis/SectionTimeline";
import { ChordLegend } from "../components/chords/ChordLegend";
import { DemoBadge } from "../components/common/DemoBadge";

interface AnalysisProps {
  fileState: {
    selectedFile: FileState | File | null;
    audioUrl: string | null;
  };
  analysisData: any;
  onBack: () => void;
}

export function Analysis({ fileState, analysisData, onBack }: AnalysisProps) {
  const { selectedFile, audioUrl } = fileState;
  
  const [ws, setWs] = useState<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [isLooping, setIsLooping] = useState(false);
  const [zoom, setZoom] = useState(0);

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
  }, [isMuted, volume, speed]);

  const togglePlayPause = useCallback(() => {
    if (ws) ws.playPause();
  }, [ws]);

  const handleSeek = useCallback((time: number) => {
    if (ws) ws.setTime(time);
  }, [ws]);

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

  const handleZoomChange = useCallback((newZoom: number) => {
    setZoom(newZoom);
    if (ws) {
      if (newZoom === 0) {
        ws.zoom(1);
      } else {
        ws.zoom(newZoom);
      }
    }
  }, [ws]);

  const handleFinish = useCallback(() => {
    if (isLooping && ws) {
      ws.play();
    } else {
      setIsPlaying(false);
    }
  }, [isLooping, ws]);

  if (!audioUrl || !selectedFile || !analysisData) {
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

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <KeyCard data={analysisData} />
          <ScaleCard data={analysisData} />
          <TempoCard data={analysisData} />
          <DurationCard duration={currentDuration} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <StatsCard 
            title="Beats" 
            value={beats.length} 
            icon={<Activity size={24} />} 
            colorClass="cyan" 
          />
          <StatsCard 
            title="Mesures" 
            value={measures.length} 
            icon={<Disc3 size={24} />} 
            colorClass="pink" 
          />
        </div>

        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col mb-4">
          <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-surface/50">
            <h3 className="text-sm font-bold text-text-main">Visualisation Structurelle & Harmonique</h3>
            <WaveformZoom zoom={zoom} onZoomChange={handleZoomChange} />
          </div>
          
          <div className="p-4 sm:p-6 pb-6 relative">
            <Waveform 
              audioUrl={audioUrl}
              onReady={handleReady}
              onTimeUpdate={setCurrentTime}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onFinish={handleFinish}
            />
            
            <SectionTimeline 
              sections={sections}
              currentTime={currentTime}
              duration={duration || currentDuration}
              ws={ws}
              onSeek={handleSeek}
            />
            <MeasureTimeline 
              measures={measures}
              currentTime={currentTime}
              duration={duration || currentDuration}
              ws={ws}
            />
            <BeatTimeline 
              beats={beats}
              downbeats={analysisData?.downbeats || []}
              currentTime={currentTime}
              duration={duration || currentDuration}
              ws={ws}
            />
            <ChordTimeline
              chords={chords}
              currentTime={currentTime}
              duration={duration || currentDuration}
              ws={ws}
              onSeek={handleSeek}
            />
          </div>
        </div>
        
        <ChordLegend />
        
      </div>

      <div className="absolute bottom-0 left-0 right-0 z-20 shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.5)]">
        <PlayerControls 
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          volume={volume}
          isMuted={isMuted}
          speed={speed}
          isLooping={isLooping}
          onPlayPause={togglePlayPause}
          onVolumeChange={handleVolumeChange}
          onToggleMute={toggleMute}
          onSpeedChange={handleSpeedChange}
          onToggleLoop={() => setIsLooping(!isLooping)}
        />
      </div>
    </div>
  );
}
