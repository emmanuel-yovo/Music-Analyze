import { motion } from "motion/react";
import { Info, Code, Shield, Heart } from "lucide-react";

export function About() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 md:p-10 max-w-4xl mx-auto"
    >
      <div className="mb-10 space-y-4">
        <h1 className="text-3xl md:text-4xl font-bold font-display tracking-tight text-text-main">
          À propos
        </h1>
        <p className="text-text-muted text-lg">
          Découvrez la technologie et la vision derrière Music Analyzer.
        </p>
      </div>

      <div className="grid gap-8">
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-accent/10 text-accent p-3 rounded-xl">
              <Info size={24} />
            </div>
            <h2 className="text-xl font-bold text-text-main">Notre Mission</h2>
          </div>
          <p className="text-text-muted leading-relaxed">
            Music Analyzer a été conçu pour simplifier le processus de transcription et de compréhension musicale. 
            Que vous soyez musicien professionnel, producteur ou simplement passionné, notre outil analyse la 
            structure harmonique, le tempo et la tonalité de vos morceaux pour vous offrir une vue d'ensemble 
            claire et exploitable.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="bg-surface border border-border rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-3 text-text-main">
              <Code size={20} className="text-accent" />
              <h3 className="font-semibold">Technologie</h3>
            </div>
            <p className="text-sm text-text-muted leading-relaxed">
              Propulsé par des algorithmes d'analyse audio avancés, l'interface moderne est construite avec React, 
              Tailwind CSS et un moteur de rendu de formes d'ondes haute performance.
            </p>
          </div>

          <div className="bg-surface border border-border rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-3 text-text-main">
              <Shield size={20} className="text-accent" />
              <h3 className="font-semibold">Confidentialité</h3>
            </div>
            <p className="text-sm text-text-muted leading-relaxed">
              Vos fichiers audio sont traités de manière sécurisée. Les processus d'analyse s'exécutent en mémoire 
              et aucune donnée musicale personnelle n'est conservée à long terme sans votre accord.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mt-8 text-sm text-text-muted">
          <span>Fait avec</span>
          <Heart size={16} className="text-accent" />
          <span>pour les passionnés de musique.</span>
        </div>
      </div>
    </motion.div>
  );
}
