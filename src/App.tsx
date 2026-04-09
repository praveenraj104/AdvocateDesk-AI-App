/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { ChatWindow } from "./components/ChatWindow";
import { Case, Message } from "./types";
import { analyzeCase, AnalysisMode } from "./services/geminiService";
import { TooltipProvider } from "./components/ui/tooltip";
import { generateLegalReport } from "./lib/pdfGenerator";
import { Menu, X } from "lucide-react";
import { Button } from "./components/ui/button";
import { cn } from "./lib/utils";

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [cases, setCases] = useState<Case[]>(() => {
    try {
      const saved = localStorage.getItem("advocate_desk_cases");
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error("Failed to load cases from localStorage", e);
      return [];
    }
  });
  const [activeCaseId, setActiveCaseId] = useState<string | null>(() => {
    return localStorage.getItem("advocate_desk_active_id") || null;
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem("advocate_desk_cases", JSON.stringify(cases));
  }, [cases]);

  useEffect(() => {
    if (activeCaseId) {
      localStorage.setItem("advocate_desk_active_id", activeCaseId);
    } else {
      localStorage.removeItem("advocate_desk_active_id");
    }
  }, [activeCaseId]);

  const handleNewCase = () => {
    const newCase: Case = {
      id: Date.now().toString(),
      title: "New Case",
      description: "",
      lastUpdated: Date.now(),
      messages: []
    };
    setCases([newCase, ...cases]);
    setActiveCaseId(newCase.id);
  };

  const handleSelectCase = (id: string) => {
    setActiveCaseId(id);
  };

  const handleDeleteCase = (id: string) => {
    setCases(cases.filter(c => c.id !== id));
    if (activeCaseId === id) {
      setActiveCaseId(null);
    }
  };

  const handleSendMessage = async (content: string, mode: AnalysisMode = 'chat') => {
    setIsLoading(true);
    let targetCaseId = activeCaseId;
    let currentHistory: Message[] = [];

    // Command detection for manual input
    let targetMode = mode;
    if (mode === 'chat') {
      const lowerContent = content.toLowerCase().trim();
      if (lowerContent === 'legal sections') targetMode = 'sections';
      else if (lowerContent === 'speaking lines') targetMode = 'speaking';
      else if (lowerContent === 'defense strategy') targetMode = 'defense';
      else if (lowerContent === 'prosecution strategy') targetMode = 'prosecution';
      else if (lowerContent === 'evidence analysis') targetMode = 'evidence';
      else if (lowerContent === 'next steps') targetMode = 'steps';
      else if (lowerContent === 'full report' || lowerContent === 'yes') targetMode = 'report';
      else if (lowerContent === 'complete engine' || lowerContent === 'engine') targetMode = 'engine';
    }

    // Add user message
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: Date.now()
    };

    if (!targetCaseId) {
      // Create a case if none exists
      const newCase: Case = {
        id: Date.now().toString(),
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        description: content,
        lastUpdated: Date.now(),
        messages: [userMsg]
      };
      setCases(prev => [newCase, ...prev]);
      setActiveCaseId(newCase.id);
      targetCaseId = newCase.id;
    } else {
      const activeCase = cases.find(c => c.id === targetCaseId);
      if (activeCase) {
        currentHistory = activeCase.messages || [];
        setCases(prev => prev.map(c => 
          c.id === targetCaseId 
            ? { 
                ...c, 
                messages: [...(c.messages || []), userMsg], 
                lastUpdated: Date.now(),
                title: c.title === "New Case" ? content.slice(0, 30) + (content.length > 30 ? "..." : "") : c.title
              } 
            : c
        ));
      } else {
        // Fallback: if activeCaseId is set but case not found, create one
        const newCase: Case = {
          id: Date.now().toString(),
          title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
          description: content,
          lastUpdated: Date.now(),
          messages: [userMsg]
        };
        setCases(prev => [newCase, ...prev]);
        setActiveCaseId(newCase.id);
        targetCaseId = newCase.id;
      }
    }

    try {
      const chatHistory = currentHistory.map(m => ({ role: m.role, content: m.content }));
      const result = await analyzeCase(content, chatHistory, targetMode);

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.text,
        analysis: result.analysis,
        timestamp: Date.now()
      };

      setCases(prev => prev.map(c => 
        c.id === targetCaseId ? { ...c, messages: [...(c.messages || []), assistantMsg], lastUpdated: Date.now() } : c
      ));
    } catch (error) {
      console.error("Error processing message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const activeCase = cases.find(c => c.id === activeCaseId);

  const handleQuickAction = (action: string) => {
    if (!activeCaseId) return;

    switch (action) {
      case "sections":
        handleSendMessage("legal sections", "sections");
        break;
      case "speaking":
        handleSendMessage("speaking lines", "speaking");
        break;
      case "defense":
        handleSendMessage("defense strategy", "defense");
        break;
      case "prosecution":
        handleSendMessage("prosecution strategy", "prosecution");
        break;
      case "evidence":
        handleSendMessage("evidence analysis", "evidence");
        break;
      case "steps":
        handleSendMessage("next steps", "steps");
        break;
      case "report":
        handleSendMessage("full report", "report");
        break;
      case "engine":
        handleSendMessage("complete engine", "engine");
        break;
      case "pdf":
        const lastAnalysis = activeCase?.messages?.filter(m => m.role === 'assistant' && m.analysis).pop()?.analysis;
        if (lastAnalysis) {
          generateLegalReport(lastAnalysis, activeCase?.title || "Case Analysis");
        }
        break;
    }
  };

  return (
    <TooltipProvider>
      <div className="flex h-screen w-full overflow-hidden bg-white relative">
        {/* Mobile Overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/40 z-30 md:hidden transition-opacity duration-300"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <Sidebar 
          cases={cases}
          activeCaseId={activeCaseId}
          onNewCase={handleNewCase}
          onSelectCase={handleSelectCase}
          onDeleteCase={handleDeleteCase}
          onQuickAction={handleQuickAction}
          isLoading={isLoading}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        
        <main className="flex-1 h-full relative flex flex-col min-w-0 transition-all duration-300 ease-in-out">
          {/* Top Header Bar */}
          <header className="h-14 border-b border-slate-100 flex items-center px-4 bg-white/80 backdrop-blur-sm z-20 flex-shrink-0">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className={cn(
                  "h-9 w-9 text-slate-500 hover:text-classic-rose hover:bg-classic-rose/5 transition-all duration-300",
                  isSidebarOpen ? "fixed left-4 md:relative md:left-0 z-50 text-white md:text-slate-500" : "relative z-50"
                )}
              >
                {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
              
              <div className="ml-2 flex items-center gap-2">
                {!isSidebarOpen && (
                  <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-300">
                    <div className="w-7 h-7 bg-classic-rose rounded flex items-center justify-center">
                      <span className="text-[10px] font-black text-white">AD</span>
                    </div>
                    <h1 className="text-sm font-black text-classic-rose uppercase tracking-tight">AdvocateDesk</h1>
                  </div>
                )}
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-hidden">
            <ChatWindow 
              messages={activeCase?.messages || []}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
            />
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}

