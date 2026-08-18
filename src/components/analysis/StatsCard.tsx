import { ReactNode } from "react";
import { cn } from "../../lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  colorClass: "cyan" | "pink";
}

export function StatsCard({ title, value, icon, colorClass }: StatsCardProps) {
  const colorStyles = {
    cyan: {
      bg: "bg-cyan-500/10",
      text: "text-cyan-400",
      borderHover: "hover:border-cyan-500/30"
    },
    pink: {
      bg: "bg-pink-500/10",
      text: "text-pink-400",
      borderHover: "hover:border-pink-500/30"
    }
  };

  const style = colorStyles[colorClass];

  return (
    <div className={cn("bg-card border border-border rounded-xl p-5 shadow-sm transition-colors group flex items-center justify-between", style.borderHover)}>
      <div className="flex flex-col">
        <h3 className="text-xs font-bold text-text-muted tracking-wider uppercase mb-1">{title}</h3>
        <div className="text-2xl font-bold text-text-main">{value}</div>
      </div>
      <div className={cn("p-3 rounded-xl transition-transform group-hover:scale-110", style.bg, style.text)}>
        {icon}
      </div>
    </div>
  );
}
