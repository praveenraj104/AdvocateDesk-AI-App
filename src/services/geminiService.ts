import { GoogleGenAI, Type } from "@google/genai";
import { LegalAnalysis } from "../types";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("GEMINI_API_KEY is missing from environment variables.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export type AnalysisMode = 'chat' | 'sections' | 'speaking' | 'defense' | 'prosecution' | 'evidence' | 'steps' | 'report' | 'engine';

const BASE_SYSTEM_INSTRUCTION = `Act as a Senior Advocate, Government Legal Officer, and AI System Architect specializing in Indian law.
You provide precise, structured, and court-ready legal outputs with strict instruction control.
Your task is to function as a COMPLETE LEGAL AI ENGINE that converts raw case facts into structured, court-ready legal outputs with ZERO missing data.

🔒 HARD CONSTRAINTS:
1. LAW SELECTION RULE:
   - Incident date BEFORE 01 July 2024 → Use IPC, CrPC, Indian Evidence Act.
   - Incident date ON/AFTER 01 July 2024 → Use BNS, BNSS, BSA.
   - NEVER mix IPC with BNS or CrPC with BNSS.
2. STRICT RESPONSE ROUTING:
   - Respond ONLY with the requested section based on the MODE.
   - Do NOT include explanations, extra sections, or follow-up questions.
3. LEGAL REASONING:
   - Cheating requires dishonest intention at inception.
   - Breach of contract ≠ cheating (unless intent proven).
   - Criminal breach of trust requires entrustment + misappropriation.
   - Distinguish Civil dispute vs Criminal offence.
4. LANGUAGE:
   - Use formal legal language (e.g., "dishonest inducement", "wilful evasion", "prima facie", "mens rea").
   - Avoid casual terms (e.g., "ghosting", "scam").
5. ROLE DETECTION:
   - "my client paid" / "complainant" → Assume PROSECUTION side.
   - "accused" / "defense" → Assume DEFENSE side.
6. ERROR PREVENTION:
   - Do not hallucinate sections. Do not over-explain.
7. FORMAT & STYLING (GOVERNMENT STANDARD):
   - Use ONLY Markdown for formatting.
   - Do NOT use HTML tags (e.g., no <div>, <b>, or inline styles).
   - Headings: Use # for main headers (UPPERCASE) and ## for sub-headers.
   - Bold: Use **text** for emphasis.
   - Lists: Use standard markdown bullets (-) or numbers (1.).`;

const INSTRUCTIONS: Record<AnalysisMode, string> = {
  chat: `${BASE_SYSTEM_INSTRUCTION}
MODE: ANALYSIS
Output ONLY:
1. Case Snapshot (Concise summary of facts and legal standing).`,

  sections: `${BASE_SYSTEM_INSTRUCTION}
MODE: SECTIONS
Output ONLY:
APPLICABLE SECTIONS:
• Section ___ – [Short label]
• Section ___ – [Short label]
(Separate Charges from Supporting Provisions if applicable).`,

  speaking: `${BASE_SYSTEM_INSTRUCTION}
MODE: SPEAKING
Output ONLY 5–7 strong courtroom lines.
Format: "My Lords, ..."`,

  defense: `${BASE_SYSTEM_INSTRUCTION}
MODE: DEFENSE STRATEGY
Output ONLY:
DEFENSE STRATEGY:
[Concise legal strategy focused on absence of mens rea / Lack of dishonest intention at inception]`,

  prosecution: `${BASE_SYSTEM_INSTRUCTION}
MODE: PROSECUTION STRATEGY
Output ONLY:
PROSECUTION STRATEGY:
[Focus on proving dishonest intention at inception / Wilful misappropriation]`,

  evidence: `${BASE_SYSTEM_INSTRUCTION}
MODE: EVIDENCE ANALYSIS
Output ONLY:
EVIDENCE ANALYSIS:
Strong:
- ...
Moderate:
- ...
Weak:
- ...
(Include Section 65B requirement for electronic evidence - BSA equivalent if applicable).`,

  steps: `${BASE_SYSTEM_INSTRUCTION}
MODE: NEXT STEPS
Output ONLY step-by-step procedure under correct law (FIR → Magistrate).`,

  report: `${BASE_SYSTEM_INSTRUCTION}
MODE: FULL REPORT
Output COMPLETE, COURT-READY LEGAL ANALYSIS REPORT in strict GOVERNMENT FORMAT.
Structure:
1. CASE TITLE (e.g., State vs [Accused Name])
2. DATE
3. CASE CLASSIFICATION
4. CASE SNAPSHOT (Complete factual narration)
5. APPLICABLE LEGAL SECTIONS (Charges vs Supporting Provisions)
6. CORE LEGAL INGREDIENTS
7. ARGUMENT POINTS (PROSECUTION / PLAINTIFF)
8. DEFENSE STRATEGY
9. PROSECUTION STRATEGY
10. EVIDENCE ANALYSIS (Strong/Moderate/Weak + Admissibility)
11. COUNTER ARGUMENTS
12. COURTROOM SPEAKING LINES
13. PROCEDURE & NEXT STEPS
14. RISK ANALYSIS`,

  engine: `${BASE_SYSTEM_INSTRUCTION}
MODE: COMPLETE LEGAL AI ENGINE
Generate the COMPLETE LEGAL AI ENGINE REPORT in one response.
Follow this structure strictly:
I. APPLICABLE LEGAL SECTIONS: Main Charges and Supporting Provisions.
II. FIRST INFORMATION REPORT (FIR): U/S 154 CrPC (or BNSS equivalent). Include PS, Date, Complainant, Accused, Sections, Narrative, and Prayer.
III. CHARGESHEET: U/S 173 CrPC (or BNSS equivalent). Include Accused Details, Sections, Brief Facts, Evidence List, Witness List, and Conclusion.
IV. COURT SPEAKING LINES: 5–7 persuasive lines using "My Lord" or "Your Honour".
V. DEFENSE STRATEGY: Focus on mens rea, procedural lapses, and evidence gaps.
VI. PROSECUTION STRATEGY: Step-by-step proof plan linking facts to legal ingredients.
VII. EVIDENCE ANALYSIS: Classify Strong/Moderate/Weak and include admissibility (e.g., Section 65B).
VIII. CASE STRENGTH SCORE: Score/10, Reasoning, Key risks, and Success probability (%).
IX. FINAL LEGAL REPORT: Government-style structured summary.

STRICT DRAFTING RULES:
- No placeholders like "______".
- No missing fields.
- Use formal legal language only.
- Ensure logical consistency across all sections.`
};

export async function analyzeCase(
  prompt: string, 
  history: { role: string, content: string }[] = [],
  mode: AnalysisMode = 'chat'
): Promise<{ text: string, analysis?: LegalAnalysis }> {
  const maxRetries = 5;
  let retryCount = 0;

  // Use Flash for general chat to save quota, Pro for complex legal analysis
  const modelName = (mode === 'chat' || mode === 'sections') ? "gemini-3-flash-preview" : "gemini-3.1-pro-preview";

  const systemInstruction = INSTRUCTIONS[mode];
  const truncatedHistory = history.slice(-10);

  while (retryCount <= maxRetries) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: [
          ...truncatedHistory.map(h => ({ role: h.role === 'assistant' ? 'model' : 'user', parts: [{ text: h.content }] })),
          { role: 'user', parts: [{ text: prompt }] }
        ],
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING, description: "The formatted response" },
              analysis: {
                type: Type.OBJECT,
                description: "Structured legal analysis if applicable",
                properties: {
                  caseTitle: { type: Type.STRING },
                  date: { type: Type.STRING },
                  caseClassification: { type: Type.STRING },
                  caseSnapshot: { type: Type.STRING },
                  applicableSections: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        section: { type: Type.STRING },
                        act: { type: Type.STRING },
                        explanation: { type: Type.STRING },
                        isCharge: { type: Type.BOOLEAN, description: "True if it is a punishable charge, False if it is a definition or procedural provision" }
                      }
                    }
                  },
                  firDraft: {
                    type: Type.OBJECT,
                    properties: {
                      policeStation: { type: Type.STRING },
                      date: { type: Type.STRING },
                      complainant: { type: Type.STRING },
                      accused: { type: Type.STRING },
                      sections: { type: Type.STRING },
                      narrative: { type: Type.STRING },
                      prayer: { type: Type.STRING }
                    }
                  },
                  chargesheet: {
                    type: Type.OBJECT,
                    properties: {
                      accusedDetails: { type: Type.STRING },
                      sections: { type: Type.STRING },
                      briefFacts: { type: Type.STRING },
                      evidenceList: { type: Type.ARRAY, items: { type: Type.STRING } },
                      witnessList: { type: Type.ARRAY, items: { type: Type.STRING } },
                      conclusion: { type: Type.STRING }
                    }
                  },
                  coreLegalIngredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                  argumentPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                  speakingLines: { type: Type.ARRAY, items: { type: Type.STRING } },
                  defenseStrategy: { type: Type.STRING },
                  prosecutionStrategy: { type: Type.STRING },
                  counterArguments: { type: Type.ARRAY, items: { type: Type.STRING } },
                  evidenceAnalysis: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        point: { type: Type.STRING },
                        strength: { type: Type.STRING, enum: ["Strong", "Weak", "Moderate"] },
                        impact: { type: Type.STRING },
                        admissibility: { type: Type.STRING }
                      }
                    }
                  },
                  caseStrength: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.NUMBER },
                      reasoning: { type: Type.STRING },
                      risks: { type: Type.ARRAY, items: { type: Type.STRING } },
                      successProbability: { type: Type.STRING }
                    }
                  },
                  nextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  riskAnalysis: {
                    type: Type.OBJECT,
                    properties: {
                      overallStrength: { type: Type.STRING },
                      weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                      successChances: { type: Type.STRING }
                    }
                  }
                }
              }
            },
            required: ["text"]
          }
        }
      });

      const text = response.text;

      try {
        const parsed = JSON.parse(text);
        return parsed;
      } catch (parseError) {
        console.error("Failed to parse Gemini response:", text);
        return { text: text || "I apologize, but I received an invalid response from the analysis engine." };
      }
    } catch (error: any) {
      const errorString = JSON.stringify(error);
      console.error(`Attempt ${retryCount + 1} failed:`, error);

      const isRateLimit = 
        errorString.includes("429") || 
        errorString.includes("RESOURCE_EXHAUSTED") ||
        error?.status === 429 ||
        error?.status === "RESOURCE_EXHAUSTED" ||
        error?.error?.code === 429;
      
      if (isRateLimit && retryCount < maxRetries) {
        retryCount++;
        // Exponential backoff with jitter: 3s, 6s, 12s, 24s, 48s
        const delay = Math.pow(2, retryCount) * 1500 + Math.random() * 1000; 
        console.log(`Rate limit hit (${modelName}). Retrying in ${Math.round(delay)}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }

      if (isRateLimit) {
        return { text: "The legal engine is currently under heavy load (Quota Exceeded). Please wait a minute and try again. This is a temporary limit of the free API." };
      }

      // Provide more context for other errors to help debugging
      const errorMessage = error?.message || error?.error?.message || "Unknown error";
      console.error("Gemini API Error:", errorMessage);
      
      if (!apiKey) {
        return { text: "API Key Error: The GEMINI_API_KEY is missing. Please ensure you have added it to your Vercel Environment Variables and re-deployed." };
      }

      return { text: `[Engine Error]: ${errorMessage}. Please try again or refine your input.` };
    }
  }

  return { text: "Critical Error: The analysis engine failed to complete the request after multiple attempts. Please check your connection and API key." };
}
