import { motion } from "motion/react";

export function DemoBadge() {
  return (
    <div className="flex justify-center mb-4">
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-accent/20 text-accent border border-accent/30 px-3 py-1 rounded-full text-xs font-bold tracking-wider flex items-center gap-2 shadow-sm"
      >
        <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
        MODE DÉMO
      </motion.div>
    </div>
  );
}
