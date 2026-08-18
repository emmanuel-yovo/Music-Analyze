import { useEffect, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import TimelinePlugin from "wavesurfer.js/dist/plugins/timeline.esm.js";
import { ErrorMessage } from "../common/ErrorMessage";
import { Loader2 } from "lucide-react";

interface WaveformProps {
  audioUrl: string;
  onReady: (ws: WaveSurfer, duration: number) => void;
  onTimeUpdate: (time: number) => void;
  onPlay: () => void;
  onPause: () => void;
  onFinish: () => void;
}

export function Waveform({ audioUrl, onReady, onTimeUpdate, onPlay, onPause, onFinish }: WaveformProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WaveSurfer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current || !timelineRef.current) return;
    setIsReady(false);

    try {
      const ws = WaveSurfer.create({
        container: containerRef.current,
        waveColor: '#27272a', // slate-700
        progressColor: '#ffffff', // accent
        cursorColor: '#FFFFFF',
        height: 128,
        barWidth: 2,
        barGap: 2,
        barRadius: 2,
        normalize: true,
        plugins: [
          TimelinePlugin.create({
            container: timelineRef.current,
            height: 24,
            timeInterval: 10,
            primaryLabelInterval: 10,
            style: {
              fontSize: '10px',
              color: '#94A3B8', // text-muted
            }
          })
        ]
      });

      wsRef.current = ws;

      ws.on('ready', () => {
        setIsReady(true);
        onReady(ws, ws.getDuration());
      });

      ws.on('audioprocess', (time) => {
        onTimeUpdate(time);
      });
      
      ws.on('seeking', () => {
        onTimeUpdate(ws.getCurrentTime());
      });

      ws.on('play', onPlay);
      ws.on('pause', onPause);
      ws.on('finish', onFinish);

      ws.on('error', (err) => {
        console.error("WaveSurfer error:", err);
        setError("Impossible de charger le fichier audio. Veuillez vérifier que le fichier est valide.");
      });

      ws.load(audioUrl);

      return () => {
        ws.destroy();
      };
    } catch (err) {
      console.error("Failed to initialize WaveSurfer:", err);
      setError("Erreur lors de l'initialisation du lecteur audio.");
    }
  }, [audioUrl]);

  return (
    <div className="w-full flex flex-col gap-2 relative">
      {error && <ErrorMessage message={error} onClose={() => setError(null)} />}
      
      <div className="bg-card border border-border rounded-xl px-4 py-6 shadow-sm overflow-hidden relative min-h-[180px]">
        {!isReady && !error && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-card/80 backdrop-blur-sm">
            <Loader2 className="w-6 h-6 animate-spin text-accent mb-2" />
            <span className="text-sm font-medium text-text-muted">Chargement du waveform...</span>
          </div>
        )}
        {/* Timeline Ruler Container */}
        <div ref={timelineRef} className="w-full mb-1 opacity-70" />
        
        {/* Waveform Container */}
        <div ref={containerRef} className="w-full relative cursor-text" />
      </div>
    </div>
  );
}
