import React, { useState, useRef, useEffect } from "react";
import { Send, FileText, User, Loader2, Download, Scale } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Message, LegalAnalysis } from "../types";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";
import { generateLegalReport } from "../lib/pdfGenerator";

interface ChatWindowProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  isLoading: boolean;
}

export function ChatWindow({ messages, onSendMessage, isLoading }: ChatWindowProps) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollToBottom = () => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    };
    
    // Immediate scroll
    scrollToBottom();
    
    // Delayed scroll to account for rendering/images
    const timeoutId = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(timeoutId);
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput("");
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <ScrollArea className="flex-1 min-h-0" viewportRef={scrollRef}>
        <div className="p-6 w-full space-y-8 pb-12">
          {(!messages || messages.length === 0) && (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-classic-rose to-orange-juice rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative w-28 h-28 bg-white rounded-full flex items-center justify-center shadow-xl overflow-hidden border-2 border-orange-juice">
                  <img 
                    src="/image.png" 
                    alt="AdvocateDesk Engine"
                    className="w-20 h-20 object-contain"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      const container = e.currentTarget.parentElement;
                      if (container) {
                        container.innerHTML = '<div class="text-classic-rose font-black text-2xl">AI</div>';
                      }
                    }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold text-classic-rose tracking-tight uppercase">Complete Legal AI Engine</h2>
                <p className="text-slate-600 max-w-md mx-auto text-sm leading-relaxed">
                  Transforming raw case facts into structured, court-ready legal reports with precision and authority.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8 w-full max-w-4xl">
                <Card className="bg-white border-2 border-classic-rose/20 hover:border-orange-juice hover:shadow-md transition-all cursor-pointer group" onClick={() => setInput("Case: Property dispute over ancestral land. Timeline: Dispute started in 2015. Evidence: Sale deed from 1980, mutation records. Goal: Establish ownership rights.")}>
                  <CardContent className="p-6 text-left">
                    <p className="text-base font-bold text-classic-rose group-hover:text-classic-rose/80 uppercase tracking-tight">Property Dispute</p>
                    <p className="text-sm text-slate-700 mt-2">Analyze land ownership and sale deeds.</p>
                  </CardContent>
                </Card>
                <Card className="bg-white border-2 border-classic-rose/20 hover:border-orange-juice hover:shadow-md transition-all cursor-pointer group" onClick={() => setInput("Case: Section 498A IPC filed by wife. Facts: Allegations of mental cruelty and dowry demands. Evidence: WhatsApp chats, medical reports. Goal: Seek anticipatory bail.")}>
                  <CardContent className="p-6 text-left">
                    <p className="text-base font-bold text-classic-rose group-hover:text-classic-rose/80 uppercase tracking-tight">Matrimonial Case</p>
                    <p className="text-sm text-slate-700 mt-2">Defense strategy for 498A allegations.</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages?.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-4 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex gap-3 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden ${m.role === 'user' ? 'bg-orange-juice' : 'bg-white border-2 border-classic-rose'}`}>
                    {m.role === 'user' ? (
                      <User className="w-5 h-5 text-classic-rose" />
                    ) : (
                      <img 
                        src="/image.png" 
                        alt="AI" 
                        className="w-6 h-6 object-contain"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const container = e.currentTarget.parentElement;
                          if (container) {
                            container.innerHTML = '<div class="text-classic-rose font-black text-xs">AI</div>';
                          }
                        }}
                      />
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className={`p-4 rounded-2xl shadow-md border-2 ${m.role === 'user' ? 'bg-orange-juice border-orange-juice text-classic-rose' : 'bg-white border-classic-rose/10 text-slate-900'}`}>
                      <div className="prose prose-slate max-w-none prose-sm">
                        <ReactMarkdown>{m.content}</ReactMarkdown>
                      </div>
                    </div>

                    {m.analysis && (
                      <AnalysisCard analysis={m.analysis} />
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <div className="flex gap-4 justify-start">
              <div className="w-8 h-8 rounded-full bg-white border-2 border-classic-rose flex items-center justify-center flex-shrink-0 overflow-hidden">
                <img 
                  src="/image.png" 
                  alt="AI" 
                  className="w-6 h-6 object-contain"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const container = e.currentTarget.parentElement;
                    if (container) {
                      container.innerHTML = '<div class="text-classic-rose font-black text-xs">AI</div>';
                    }
                  }}
                />
              </div>
              <div className="bg-white border-2 border-classic-rose/10 p-4 rounded-2xl shadow-md flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-classic-rose" />
                <span className="text-sm text-slate-700 font-bold">Analyzing case facts...</span>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 bg-white border-t-2 border-orange-juice">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type case details (facts, timeline, evidence, goal)..."
            className="flex-1 bg-slate-50 border-2 border-slate-200 focus:ring-classic-rose text-slate-900 placeholder:text-slate-400"
            disabled={isLoading}
          />
          <Button type="submit" disabled={isLoading || !input.trim()} className="bg-classic-rose hover:bg-classic-rose/90 text-white font-medium px-6 shadow-lg shadow-classic-rose/20">
            <Send className="w-4 h-4" />
          </Button>
        </form>
        <p className="text-[10px] text-center text-classic-rose font-bold mt-2 uppercase tracking-wider opacity-80">
          AdvocateDesk AI Engine • High Court Standard Analysis • Confidential & Secure
        </p>
      </div>
    </div>
  );
}

function AnalysisCard({ analysis }: { analysis: LegalAnalysis }) {
  const hasSections = analysis.applicableSections && analysis.applicableSections.length > 0;
  const hasIngredients = analysis.coreLegalIngredients && analysis.coreLegalIngredients.length > 0;
  const hasArguments = analysis.argumentPoints && analysis.argumentPoints.length > 0;
  const hasSpeaking = analysis.speakingLines && analysis.speakingLines.length > 0;
  const hasEvidence = analysis.evidenceAnalysis && analysis.evidenceAnalysis.length > 0;
  const hasStrategy = !!analysis.defenseStrategy || !!analysis.prosecutionStrategy;
  const hasCounters = analysis.counterArguments && analysis.counterArguments.length > 0;
  const hasNextSteps = analysis.nextSteps && analysis.nextSteps.length > 0;
  const hasRisk = !!analysis.riskAnalysis;
  const hasFIR = !!analysis.firDraft;
  const hasChargesheet = !!analysis.chargesheet;
  const hasStrength = !!analysis.caseStrength;

  return (
    <Card className="border-2 border-orange-juice/40 bg-orange-juice/5 overflow-hidden shadow-lg">
      <div className="bg-classic-rose px-4 py-2 flex items-center justify-between border-b-2 border-orange-juice">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-orange-juice" />
          <span className="text-sm font-bold text-white uppercase tracking-wider">Complete Legal AI Engine Output</span>
        </div>
        <Button 
          variant="secondary" 
          size="sm" 
          className="h-7 text-xs gap-1 bg-orange-juice text-classic-rose font-bold hover:bg-orange-juice/90"
          onClick={() => generateLegalReport(analysis, analysis.caseTitle || "Case Analysis")}
        >
          <Download className="w-3 h-3" />
          Download PDF
        </Button>
      </div>
      <CardContent className="p-4 space-y-6">
        <div className="space-y-1 text-center border-b-2 border-orange-juice/20 pb-4">
          <h3 className="text-lg font-bold text-classic-rose uppercase tracking-tight">
            {analysis.caseTitle || "Legal Analysis Report"}
          </h3>
          <div className="flex items-center justify-center gap-4 text-xs text-slate-700 font-medium">
            <span>DATE: {analysis.date || new Date().toLocaleDateString()}</span>
            <span className="uppercase">CLASSIFICATION: {analysis.caseClassification || "General"}</span>
          </div>
        </div>

        {/* I. Applicable Legal Sections */}
        {hasSections && (
          <div className="space-y-4">
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-classic-rose uppercase tracking-widest border-l-4 border-orange-juice pl-2">I. Applicable Legal Sections</h4>
              <div className="grid gap-2">
                {analysis.applicableSections?.map((s, i) => (
                  <div key={i} className={cn(
                    "p-2 rounded border-2 text-sm font-medium",
                    s.isCharge ? "bg-white border-orange-juice/30" : "bg-slate-50 border-slate-200"
                  )}>
                    <div className="flex items-center justify-between">
                      <span className={cn("font-bold", s.isCharge ? "text-classic-rose" : "text-slate-800")}>
                        {s.section} <span className="text-slate-500 font-medium">({s.act})</span>
                      </span>
                      <Badge variant={s.isCharge ? "default" : "secondary"} className={cn("text-[9px] h-3.5 font-bold", s.isCharge ? "bg-classic-rose" : "")}>
                        {s.isCharge ? "Charge" : "Provision"}
                      </Badge>
                    </div>
                    {s.explanation && <p className="text-slate-700 text-xs mt-1">{s.explanation}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* II. FIR */}
        {hasFIR && (
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-classic-rose uppercase tracking-widest border-l-4 border-orange-juice pl-2">II. First Information Report (FIR)</h4>
            <div className="bg-white border-2 border-orange-juice/30 rounded p-4 font-mono text-[11px] text-slate-900 space-y-2 leading-relaxed shadow-sm">
              <div className="grid grid-cols-2 gap-2 border-b-2 border-orange-juice/10 pb-2">
                <div><span className="font-bold text-classic-rose">POLICE STATION:</span> {analysis.firDraft?.policeStation}</div>
                <div><span className="font-bold text-classic-rose">DATE:</span> {analysis.firDraft?.date}</div>
              </div>
              <div><span className="font-bold text-classic-rose">COMPLAINANT:</span> {analysis.firDraft?.complainant}</div>
              <div><span className="font-bold text-classic-rose">ACCUSED:</span> {analysis.firDraft?.accused}</div>
              <div><span className="font-bold text-classic-rose">OFFENCE SECTIONS:</span> {analysis.firDraft?.sections}</div>
              <div className="pt-2">
                <span className="font-bold text-classic-rose block mb-1 underline decoration-orange-juice decoration-2">COMPLAINT NARRATIVE:</span>
                <p className="whitespace-pre-wrap">{analysis.firDraft?.narrative}</p>
              </div>
              <div className="pt-2">
                <span className="font-bold text-classic-rose block mb-1 underline decoration-orange-juice decoration-2">PRAYER:</span>
                <p className="font-medium">{analysis.firDraft?.prayer}</p>
              </div>
            </div>
          </div>
        )}

        {/* III. Chargesheet */}
        {hasChargesheet && (
          <div className="space-y-2">
            <h4 className="text-xs font-black text-classic-rose uppercase tracking-widest border-l-4 border-orange-juice pl-2">III. Chargesheet</h4>
            <div className="bg-slate-50 border-2 border-slate-200 rounded p-4 text-[11px] text-slate-900 space-y-3 shadow-sm">
              <div><span className="font-black text-classic-rose">ACCUSED DETAILS:</span> <span className="font-bold">{analysis.chargesheet?.accusedDetails}</span></div>
              <div><span className="font-black text-classic-rose">OFFENCE SECTIONS:</span> <span className="font-bold">{analysis.chargesheet?.sections}</span></div>
              <div><span className="font-black text-classic-rose">BRIEF FACTS:</span> <span className="font-medium">{analysis.chargesheet?.briefFacts}</span></div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="font-black text-classic-rose block mb-1">EVIDENCE LIST:</span>
                  <ul className="list-disc list-inside space-y-0.5 font-bold">
                    {analysis.chargesheet?.evidenceList.map((e, i) => <li key={i}>{e}</li>)}
                  </ul>
                </div>
                <div>
                  <span className="font-black text-classic-rose block mb-1">WITNESS LIST:</span>
                  <ul className="list-disc list-inside space-y-0.5 font-bold">
                    {analysis.chargesheet?.witnessList.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                </div>
              </div>
              <div className="pt-2 border-t-2 border-orange-juice/10">
                <span className="font-black text-classic-rose block mb-1">CONCLUSION:</span>
                <p className="font-bold">{analysis.chargesheet?.conclusion}</p>
              </div>
            </div>
          </div>
        )}

        {/* IV. Court Speaking Lines */}
        {hasSpeaking && (
          <div className="space-y-2">
            <h4 className="text-xs font-black text-classic-rose uppercase tracking-widest border-l-4 border-orange-juice pl-2">IV. Court Speaking Lines</h4>
            <div className="space-y-2">
              {analysis.speakingLines?.map((l, i) => (
                <div key={i} className="bg-white p-3 rounded-lg italic text-sm text-slate-900 border-l-4 border-orange-juice shadow-sm font-bold">
                  "{l}"
                </div>
              ))}
            </div>
          </div>
        )}

        {/* V & VI. Strategies */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {analysis.defenseStrategy && (
            <div className="space-y-2">
              <h4 className="text-xs font-black text-classic-rose uppercase tracking-widest border-l-4 border-orange-juice pl-2">V. Defense Strategy</h4>
              <p className="text-sm text-slate-900 bg-white p-3 rounded-lg border-2 border-orange-juice/20 font-medium shadow-sm">{analysis.defenseStrategy}</p>
            </div>
          )}

          {analysis.prosecutionStrategy && (
            <div className="space-y-2">
              <h4 className="text-xs font-black text-classic-rose uppercase tracking-widest border-l-4 border-orange-juice pl-2">VI. Prosecution Strategy</h4>
              <p className="text-sm text-slate-900 bg-white p-3 rounded-lg border-2 border-orange-juice/20 font-medium shadow-sm">{analysis.prosecutionStrategy}</p>
            </div>
          )}
        </div>

        {/* VII. Evidence Analysis */}
        {hasEvidence && (
          <div className="space-y-2">
            <h4 className="text-xs font-black text-classic-rose uppercase tracking-widest border-l-4 border-orange-juice pl-2">VII. Evidence Analysis</h4>
            <div className="space-y-3">
              {analysis.evidenceAnalysis?.map((e, i) => (
                <div key={i} className="bg-white p-3 rounded-lg border-2 border-slate-100 space-y-2 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-slate-900 text-sm">{e.point}</span>
                    <Badge variant={e.strength === 'Strong' ? 'default' : e.strength === 'Weak' ? 'destructive' : 'secondary'} className={cn("text-[10px] h-4 font-bold", e.strength === 'Strong' ? "bg-green-600" : "")}>
                      {e.strength}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-700 font-medium">{e.impact}</p>
                  {e.admissibility && (
                    <div className="text-[10px] text-classic-rose font-black bg-orange-juice/20 px-2 py-1 rounded border border-orange-juice/30">
                      ADMISSIBILITY: {e.admissibility}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIII. Case Strength Score */}
        {hasStrength && (
          <div className="bg-classic-rose text-white p-5 rounded-2xl shadow-xl border-2 border-orange-juice">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xs font-black text-orange-juice uppercase tracking-widest">VIII. Case Strength Score</h4>
              <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full">
                <span className="text-3xl font-black text-orange-juice">{analysis.caseStrength?.score}</span>
                <span className="text-white/60 font-black">/ 10</span>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <span className="text-[10px] uppercase font-black text-orange-juice/80 tracking-widest">Reasoning</span>
                <p className="text-xs text-white font-bold mt-1 leading-relaxed">{analysis.caseStrength?.reasoning}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/10">
                <div>
                  <span className="text-[10px] uppercase font-black text-orange-juice/80 tracking-widest">Success Probability</span>
                  <p className="text-lg font-black text-orange-juice">{analysis.caseStrength?.successProbability}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-black text-orange-juice/80 tracking-widest">Key Risks</span>
                  <ul className="text-[10px] text-orange-juice font-bold mt-1 space-y-1">
                    {analysis.caseStrength?.risks.map((r, i) => <li key={i} className="flex items-start gap-1"><span>•</span>{r}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* IX. Case Snapshot */}
        {analysis.caseSnapshot && (
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-classic-rose uppercase tracking-widest border-l-4 border-orange-juice pl-2">IX. Case Snapshot</h4>
            <div className="text-sm text-slate-900 leading-relaxed bg-white p-5 rounded-xl border-2 border-orange-juice/20 shadow-md prose prose-slate prose-sm max-w-none">
              <ReactMarkdown>{analysis.caseSnapshot}</ReactMarkdown>
            </div>
          </div>
        )}

        {/* Additional Info (X, XI, XII) */}
        <div className="pt-4 border-t-2 border-orange-juice/20 grid grid-cols-1 md:grid-cols-2 gap-6">
          {hasIngredients && (
            <div className="space-y-2">
              <h4 className="text-xs font-black text-classic-rose uppercase tracking-widest border-l-4 border-orange-juice pl-2">X. Core Legal Ingredients</h4>
              <ul className="grid grid-cols-1 gap-1">
                {analysis.coreLegalIngredients?.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-900 font-bold">
                    <span className="text-classic-rose mt-1">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {hasNextSteps && (
            <div className="space-y-2">
              <h4 className="text-xs font-black text-classic-rose uppercase tracking-widest border-l-4 border-orange-juice pl-2">XI. Procedure & Next Steps</h4>
              <ul className="list-decimal list-inside text-sm text-slate-900 space-y-1 font-bold">
                {analysis.nextSteps?.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
