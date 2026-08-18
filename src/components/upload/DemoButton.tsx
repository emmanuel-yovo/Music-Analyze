interface DemoButtonProps {
  onLoadDemo: () => void;
  disabled?: boolean;
}

export function DemoButton({ onLoadDemo, disabled }: DemoButtonProps) {
  return (
    <div className="mt-12 text-center space-y-4">
      <p className="text-sm text-text-muted">
        Vous voulez simplement essayer ?
      </p>
      <button 
        onClick={onLoadDemo}
        disabled={disabled}
        className="text-sm font-medium text-accent hover:text-accent/80 hover:underline transition-colors px-4 py-2 disabled:opacity-50 disabled:hover:no-underline"
      >
        Essayer une démo
      </button>
    </div>
  );
}
