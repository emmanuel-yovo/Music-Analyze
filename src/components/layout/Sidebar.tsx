import {
  AudioWaveform,
  History,
  Home,
  Info,
  Settings,
  Sun,
  LogOut
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { cn } from "../../lib/utils";
import { ViewState } from "../../App";

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  activePath?: string;
  onNavigate?: (view: ViewState) => void;
}

export function Sidebar({ isOpen, setIsOpen, activePath = "dashboard", onNavigate }: SidebarProps) {
  const { signOut } = useAuth();
  
  const mainNavItems: { id: ViewState, label: string, icon: any }[] = [
    { id: "dashboard", label: "Accueil", icon: Home },
    { id: "analysis", label: "Analyse", icon: AudioWaveform },
    { id: "history", label: "Historique", icon: History },
    { id: "settings", label: "Paramètres", icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Content */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[250px] bg-sidebar border-r border-border flex flex-col transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:shrink-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Main Navigation */}
        <nav className="flex-1 pt-8 px-3 flex flex-col gap-1 overflow-y-auto">
          <div className="px-4 pb-4 mb-2 text-xs font-bold text-text-muted/50 uppercase tracking-wider">
            Menu Principal
          </div>
          {mainNavItems.map((item) => {
            const isActive = activePath === item.id;
            const Icon = item.icon;
            
            return (
              <button
                key={item.id}
                onClick={() => onNavigate && onNavigate(item.id)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors w-full text-left",
                  isActive
                    ? "bg-white/10 text-white border-l-2 border-white rounded-l-none"
                    : "text-text-muted hover:text-text-main hover:bg-surface"
                )}
              >
                <Icon size={18} className={cn(isActive && "text-white")} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Bottom Navigation */}
        <div className="p-3 border-t border-border flex flex-col gap-1">
          <button 
            onClick={() => onNavigate && onNavigate('theme')}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors w-full text-left",
              activePath === 'theme' 
                ? "bg-white/10 text-white border-l-2 border-white rounded-l-none" 
                : "text-text-muted hover:text-text-main hover:bg-surface"
            )}
          >
            <Sun size={18} className={cn(activePath === 'theme' && "text-white")} />
            Thème
          </button>
          
          <button 
            onClick={() => onNavigate && onNavigate('about')}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors w-full text-left",
              activePath === 'about' 
                ? "bg-white/10 text-white border-l-2 border-white rounded-l-none" 
                : "text-text-muted hover:text-text-main hover:bg-surface"
            )}
          >
            <Info size={18} className={cn(activePath === 'about' && "text-white")} />
            À propos
          </button>

          <button 
            onClick={signOut}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors w-full text-left text-red-400/80 hover:text-red-400 hover:bg-red-400/10 mt-2 border-t border-border/50 pt-3"
          >
            <LogOut size={18} />
            Déconnexion
          </button>
        </div>
      </aside>
    </>
  );
}
