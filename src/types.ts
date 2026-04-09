export interface LegalAnalysis {
  caseTitle?: string;
  date?: string;
  caseClassification?: string;
  caseSnapshot?: string;
  applicableSections: {
    section: string;
    act: string;
    explanation: string;
    isCharge: boolean;
  }[];
  firDraft?: {
    policeStation: string;
    date: string;
    complainant: string;
    accused: string;
    sections: string;
    narrative: string;
    prayer: string;
  };
  chargesheet?: {
    accusedDetails: string;
    sections: string;
    briefFacts: string;
    evidenceList: string[];
    witnessList: string[];
    conclusion: string;
  };
  coreLegalIngredients?: string[];
  argumentPoints: string[];
  speakingLines: string[];
  defenseStrategy: string;
  prosecutionStrategy: string;
  counterArguments: string[];
  evidenceAnalysis: {
    point: string;
    strength: 'Strong' | 'Weak' | 'Moderate';
    impact: string;
    admissibility?: string;
  }[];
  caseStrength?: {
    score: number;
    reasoning: string;
    risks: string[];
    successProbability: string;
  };
  nextSteps: string[];
  riskAnalysis?: {
    overallStrength: string;
    weaknesses: string[];
    successChances: string;
  };
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  analysis?: LegalAnalysis;
  timestamp: number;
}

export interface Case {
  id: string;
  title: string;
  description: string;
  lastUpdated: number;
  messages: Message[];
}
