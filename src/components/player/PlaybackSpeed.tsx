interface PlaybackSpeedProps {
  speed: number;
  onSpeedChange: (speed: number) => void;
}

export function PlaybackSpeed({ speed, onSpeedChange }: PlaybackSpeedProps) {
  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <select
      value={speed}
      onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
      className="bg-surface text-text-main text-xs font-medium border border-border rounded-md px-2 py-1 outline-none hover:border-text-muted transition-colors cursor-pointer"
      aria-label="Vitesse de lecture"
    >
      {speeds.map((s) => (
        <option key={s} value={s}>
          {s}x
        </option>
      ))}
    </select>
  );
}
