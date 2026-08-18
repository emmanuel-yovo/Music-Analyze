import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Cpu, HardDrive, Volume2, Shield, User, LogOut, Loader2 } from "lucide-react";
import { cn } from "../lib/utils";
import { useAuth } from "../contexts/AuthContext";
import { saveUserSettings, getUserSettings } from "../api/db";

interface ToggleProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}

function Toggle({ label, description, checked, onChange }: ToggleProps) {
  return (
    <div className="flex items-center justify-between py-4">
      <div className="pr-4">
        <div className="text-sm font-semibold text-text-main">{label}</div>
        <div className="text-sm text-text-muted mt-0.5">{description}</div>
      </div>
      <button
        onClick={onChange}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20",
          checked ? "bg-white" : "bg-surface border-border"
        )}
        role="switch"
        aria-checked={checked}
      >
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-black shadow ring-0 transition duration-200 ease-in-out",
            checked ? "translate-x-5 bg-black" : "translate-x-0 bg-text-muted"
          )}
        />
      </button>
    </div>
  );
}

export function Settings() {
  const { currentUser, signOut } = useAuth();
  
  const [settings, setSettings] = useState({
    highPrecision: true,
    autoAnalyze: true,
    hardwareAcceleration: true,
    saveHistory: true,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSettings() {
      if (currentUser) {
        setLoading(true);
        const data = await getUserSettings(currentUser.uid);
        if (data) {
          setSettings(prev => ({ ...prev, ...data }));
        }
        setLoading(false);
      }
    }
    loadSettings();
  }, [currentUser]);

  const toggleSetting = async (key: keyof typeof settings) => {
    const newSettings = { ...settings, [key]: !settings[key] };
    setSettings(newSettings);
    
    // Save to Firestore in background
    if (currentUser) {
      saveUserSettings(currentUser.uid, newSettings).catch(console.error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-20">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 md:p-10 max-w-4xl mx-auto"
    >
      <div className="mb-10 space-y-4">
        <h1 className="text-3xl md:text-4xl font-bold font-display tracking-tight text-text-main">
          Paramètres
        </h1>
        <p className="text-text-muted text-lg">
          Configurez le comportement de l'analyseur.
        </p>
      </div>

      <div className="grid gap-8">
        <section className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-5 border-b border-border bg-surface/30">
            <User size={20} className="text-white" />
            <h2 className="text-lg font-bold text-text-main">Compte Utilisateur</h2>
          </div>
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-text-main mb-1">Connecté en tant que</p>
                <p className="text-text-muted">{currentUser?.email || "Utilisateur Anonyme"}</p>
                {currentUser?.displayName && (
                  <p className="text-xs text-text-muted mt-1">{currentUser.displayName}</p>
                )}
              </div>
              
              <button 
                onClick={signOut}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl font-medium transition-colors"
              >
                <LogOut size={16} />
                Se déconnecter
              </button>
            </div>
          </div>
        </section>

        <section className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-5 border-b border-border bg-surface/30">
            <Cpu size={20} className="text-white" />
            <h2 className="text-lg font-bold text-text-main">Analyse</h2>
          </div>
          <div className="p-6 space-y-2">
            <Toggle 
              label="Haute précision" 
              description="Utilise des modèles plus lourds pour une meilleure détection des accords (plus lent)."
              checked={settings.highPrecision}
              onChange={() => toggleSetting('highPrecision')}
            />
            <div className="h-px w-full bg-border" />
            <Toggle 
              label="Analyse automatique" 
              description="Lance l'analyse immédiatement après la sélection d'un fichier."
              checked={settings.autoAnalyze}
              onChange={() => toggleSetting('autoAnalyze')}
            />
            <div className="h-px w-full bg-border" />
            <Toggle 
              label="Accélération matérielle" 
              description="Utilise le GPU si disponible pour accélérer le traitement du signal."
              checked={settings.hardwareAcceleration}
              onChange={() => toggleSetting('hardwareAcceleration')}
            />
          </div>
        </section>

        <section className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-5 border-b border-border bg-surface/30">
            <HardDrive size={20} className="text-white" />
            <h2 className="text-lg font-bold text-text-main">Stockage & Historique</h2>
          </div>
          <div className="p-6 space-y-2">
            <Toggle 
              label="Enregistrer l'historique" 
              description="Conserve une trace de vos analyses précédentes localement."
              checked={settings.saveHistory}
              onChange={() => toggleSetting('saveHistory')}
            />
            <div className="pt-4 mt-2 border-t border-border flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-text-main">Vider le cache</div>
                <div className="text-sm text-text-muted mt-0.5">Libère l'espace utilisé par les fichiers audio temporaires.</div>
              </div>
              <button className="px-4 py-2 bg-surface hover:bg-border border border-border rounded-lg text-sm font-medium transition-colors shrink-0">
                Effacer (1.2 MB)
              </button>
            </div>
          </div>
        </section>

        <section className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-5 border-b border-border bg-surface/30">
            <Volume2 size={20} className="text-white" />
            <h2 className="text-lg font-bold text-text-main">Lecture Audio</h2>
          </div>
          <div className="p-6">
            <div className="flex flex-col gap-3">
              <label className="text-sm font-semibold text-text-main">Qualité d'export MIDI</label>
              <select className="w-full md:w-64 bg-surface border border-border text-text-main text-sm rounded-lg focus:ring-white focus:border-white block p-2.5 outline-none">
                <option value="high">Haute résolution (960 PPQ)</option>
                <option value="standard">Standard (480 PPQ)</option>
                <option value="low">Basse résolution (96 PPQ)</option>
              </select>
              <p className="text-sm text-text-muted mt-1">Définit la précision temporelle des accords exportés.</p>
            </div>
          </div>
        </section>
      </div>
    </motion.div>
  );
}
