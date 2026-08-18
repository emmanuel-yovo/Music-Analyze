import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { ViewState } from "../../App";

interface MainLayoutProps {
  children: React.ReactNode;
  fileName?: string | null;
  currentView?: ViewState;
  onNavigate?: (view: ViewState) => void;
}

export function MainLayout({ children, fileName, currentView = 'dashboard', onNavigate }: MainLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (view: ViewState) => {
    if (onNavigate) onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden text-text-main">
      <Sidebar 
        isOpen={mobileMenuOpen} 
        setIsOpen={setMobileMenuOpen} 
        activePath={currentView}
        onNavigate={handleNavigate}
      />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <Header 
          onMenuClick={() => setMobileMenuOpen(true)} 
          fileName={fileName}
          onNavigate={handleNavigate}
        />
        
        <main className="flex-1 overflow-y-auto pt-28 pb-8 h-full">
          {children}
        </main>
      </div>
    </div>
  );
}
