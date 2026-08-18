import { motion } from "motion/react";
import { Clock } from "lucide-react";

interface ComingSoonProps {
  title: string;
}

export function ComingSoon({ title }: ComingSoonProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 md:p-10 max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-120px)] text-center space-y-6"
    >
      <div className="w-20 h-20 bg-surface border border-border rounded-2xl flex items-center justify-center text-text-muted shadow-sm mb-4">
        <Clock size={40} />
      </div>
      <h1 className="text-3xl md:text-4xl font-bold font-display tracking-tight text-text-main">
        {title}
      </h1>
      <p className="text-text-muted text-lg max-w-md">
        Cette page est actuellement en cours de développement. Elle sera disponible dans une prochaine mise à jour.
      </p>
    </motion.div>
  );
}
