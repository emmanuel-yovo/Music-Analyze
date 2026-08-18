import { Loader2 } from "lucide-react";

export function UploadProgress() {
  return (
    <div className="w-full max-w-3xl bg-card border border-border rounded-[16px] shadow-sm p-10 flex flex-col items-center justify-center text-center space-y-6">
      <Loader2 className="w-12 h-12 text-accent animate-spin" />
      
      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-text-main">
          Analyse audio en cours...
        </h3>
        <p className="text-sm text-text-muted">
          Extraction de la tonalité, du tempo et des accords. Veuillez patienter.
        </p>
      </div>
    </div>
  );
}
