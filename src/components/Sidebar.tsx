import React from "react";
import { Plus, MessageSquare, Scale, BookOpen, Shield, MessageCircle, Trash2, FileText, Download } from "lucide-react";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { Case } from "../types";
import { cn } from "../lib/utils";

interface SidebarProps {
  cases: Case[];
  activeCaseId: string | null;
  onNewCase: () => void;
  onSelectCase: (id: string) => void;
  onDeleteCase: (id: string) => void;
  onQuickAction: (action: string) => void;
  isLoading?: boolean;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ cases, activeCaseId, onNewCase, onSelectCase, onDeleteCase, onQuickAction, isLoading, isOpen, onClose }: SidebarProps) {
  return (
    <div className={cn(
      "bg-classic-rose text-white flex flex-col h-screen border-r border-classic-rose/20 overflow-hidden shadow-2xl transition-all duration-300 ease-in-out z-40",
      "fixed md:relative",
      isOpen ? "w-64 translate-x-0" : "w-0 -translate-x-full md:w-0 md:translate-x-0"
    )}>
      <div className="w-64 flex flex-col h-full flex-shrink-0">
        {/* Header Section - Fixed */}
      <div className="p-4 flex-shrink-0 bg-classic-rose/95 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-6 px-2">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center overflow-hidden border-2 border-orange-juice shadow-lg">
            <img 
              src="/image.png" 
              alt="Logo" 
              className="w-8 h-8 object-contain"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const container = e.currentTarget.parentElement;
                if (container) {
                  container.innerHTML = '<div class="text-classic-rose font-black text-lg">AI</div>';
                }
              }}
            />
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg font-black tracking-tighter leading-none text-white uppercase">Advocate<span className="text-orange-juice">Desk</span></h1>
            <span className="text-[9px] font-bold text-orange-juice/90 tracking-[0.2em] uppercase mt-0.5">AI Engine</span>
          </div>
        </div>
        
        <Button 
          onClick={onNewCase}
          disabled={isLoading}
          className="w-full justify-start gap-2 bg-orange-juice hover:bg-orange-juice/90 text-classic-rose font-bold border-none shadow-lg shadow-black/20"
        >
          <Plus className="w-4 h-4" />
          New Case
        </Button>
      </div>

      <Separator className="bg-white/10 flex-shrink-0" />

      {/* Recent Cases Section - Max Height + Independent Scroll */}
      <div className="flex flex-col max-h-[40%] min-h-[150px] overflow-hidden">
        <div className="bg-classic-rose px-4 py-3 flex-shrink-0">
          <h2 className="text-[10px] font-bold text-orange-juice uppercase tracking-[0.2em]">Recent Cases</h2>
        </div>
        <ScrollArea className="flex-1 min-h-0 px-2">
          <div className="space-y-1 pb-4">
            {cases?.length === 0 ? (
              <p className="px-4 py-2 text-xs text-white/60 italic">No recent cases</p>
            ) : (
              cases?.map((c) => (
                <div key={c.id} className="group flex items-center gap-1 px-1">
                  <Button
                    variant="ghost"
                    disabled={isLoading}
                    className={cn(
                      "flex-1 justify-start gap-2 text-white/80 hover:text-white hover:bg-white/10 truncate transition-all duration-200",
                      activeCaseId === c.id && "bg-white/20 text-white font-bold border-l-2 border-orange-juice"
                    )}
                    onClick={() => onSelectCase(c.id)}
                  >
                    <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 opacity-60" />
                    <span className="truncate text-xs font-medium">{c.title}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={isLoading}
                    className="opacity-0 group-hover:opacity-100 h-7 w-7 text-white/60 hover:text-orange-juice hover:bg-transparent transition-all"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCase(c.id);
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>

      <Separator className="bg-white/10 flex-shrink-0" />

      {/* Quick Actions Section - Flex Grow + Independent Scroll */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <div className="bg-classic-rose px-4 py-3 flex-shrink-0">
          <h2 className="text-[10px] font-bold text-orange-juice uppercase tracking-[0.2em]">Quick Actions</h2>
        </div>
        <ScrollArea className="flex-1 min-h-0 px-2">
          <div className="space-y-1 pb-6">
            <QuickActionButton 
              icon={<BookOpen className="w-4 h-4" />} 
              label="Legal Sections" 
              onClick={() => onQuickAction("sections")} 
              disabled={isLoading} 
            />
            <QuickActionButton 
              icon={<MessageCircle className="w-4 h-4" />} 
              label="Speaking Lines" 
              onClick={() => onQuickAction("speaking")} 
              disabled={isLoading} 
            />
            <QuickActionButton 
              icon={<Shield className="w-4 h-4" />} 
              label="Defense Strategy" 
              onClick={() => onQuickAction("defense")} 
              disabled={isLoading} 
            />
            <QuickActionButton 
              icon={<Scale className="w-4 h-4" />} 
              label="Prosecution Strategy" 
              onClick={() => onQuickAction("prosecution")} 
              disabled={isLoading} 
            />
            <QuickActionButton 
              icon={<FileText className="w-4 h-4" />} 
              label="Evidence Analysis" 
              onClick={() => onQuickAction("evidence")} 
              disabled={isLoading} 
            />
            <QuickActionButton 
              icon={<Plus className="w-4 h-4" />} 
              label="Procedure / Next Steps" 
              onClick={() => onQuickAction("steps")} 
              disabled={isLoading} 
            />
            <Separator className="my-2 bg-white/10 mx-2" />
            <QuickActionButton 
              icon={<FileText className="w-4 h-4" />} 
              label="Generate Full Report" 
              onClick={() => onQuickAction("report")} 
              disabled={isLoading} 
              className="text-orange-juice hover:bg-white/10"
            />
            <QuickActionButton 
              icon={<Scale className="w-4 h-4" />} 
              label="Complete Legal Engine" 
              onClick={() => onQuickAction("engine")} 
              disabled={isLoading} 
              className="text-orange-juice hover:bg-white/10"
            />
            <QuickActionButton 
              icon={<Download className="w-4 h-4" />} 
              label="Generate PDF" 
              onClick={() => onQuickAction("pdf")} 
              disabled={isLoading} 
            />
          </div>
        </ScrollArea>
      </div>
    </div>
  </div>
  );
}

function QuickActionButton({ 
  icon, 
  label, 
  onClick, 
  disabled, 
  className 
}: { 
  icon: React.ReactNode; 
  label: string; 
  onClick: () => void; 
  disabled?: boolean;
  className?: string;
}) {
  return (
    <Button 
      variant="ghost" 
      disabled={disabled}
      className={cn(
        "w-full justify-start gap-3 text-white/70 hover:text-white hover:bg-white/10 text-sm font-medium transition-all duration-200",
        className
      )}
      onClick={onClick}
    >
      <span className="opacity-70">{icon}</span>
      {label}
    </Button>
  );
}
