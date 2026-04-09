import { jsPDF } from "jspdf";
import { LegalAnalysis } from "../types";

export function generateLegalReport(analysis: LegalAnalysis, caseTitle: string) {
  const doc = new jsPDF();
  const margin = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > 275) {
      doc.addPage();
      y = 20;
      return true;
    }
    return false;
  };

  const addHeading = (text: string) => {
    checkPageBreak(15);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);
    const textWidth = doc.getTextWidth(text.toUpperCase());
    doc.text(text.toUpperCase(), (pageWidth - textWidth) / 2, y);
    y += 12;
  };

  const addSubHeading = (text: string) => {
    checkPageBreak(10);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(40, 40, 40);
    doc.text(text, margin, y);
    y += 8;
  };

  const addBodyText = (text: string, isBullet = false) => {
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(60, 60, 60);
    const prefix = isBullet ? "• " : "";
    const lines = doc.splitTextToSize(prefix + text, pageWidth - (margin * 2) - (isBullet ? 5 : 0));
    
    lines.forEach((line: string) => {
      checkPageBreak(7);
      doc.text(line, margin + (isBullet ? 5 : 0), y);
      y += 7;
    });
  };

  // Main Title
  addHeading("COMPLETE LEGAL AI ENGINE REPORT");
  y += 5;

  // Case Title & Basic Info
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(0, 0, 0);
  doc.text(`CASE TITLE: ${analysis.caseTitle || caseTitle || "State vs Accused"}`, margin, y);
  y += 7;
  doc.text(`DATE OF INCIDENT: ${analysis.date || new Date().toLocaleDateString()}`, margin, y);
  y += 10;

  // I. APPLICABLE LEGAL SECTIONS
  addSubHeading("I. APPLICABLE LEGAL SECTIONS");
  const charges = analysis.applicableSections?.filter(s => s.isCharge);
  const provisions = analysis.applicableSections?.filter(s => !s.isCharge);

  if (charges && charges.length > 0) {
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Main Charges:", margin, y);
    y += 5;
    charges.forEach(s => addBodyText(`${s.section} (${s.act}): ${s.explanation}`, true));
  }
  if (provisions && provisions.length > 0) {
    y += 3;
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Supporting Provisions:", margin, y);
    y += 5;
    provisions.forEach(s => addBodyText(`${s.section} (${s.act}): ${s.explanation}`, true));
  }
  y += 5;

  // II. FIR
  if (analysis.firDraft) {
    addSubHeading("II. FIRST INFORMATION REPORT (FIR) – U/S 154 CrPC");
    addBodyText(`POLICE STATION: ${analysis.firDraft.policeStation}`);
    addBodyText(`DATE OF COMPLAINT: ${analysis.firDraft.date}`);
    addBodyText(`COMPLAINANT: ${analysis.firDraft.complainant}`);
    addBodyText(`ACCUSED: ${analysis.firDraft.accused}`);
    addBodyText(`OFFENCE SECTIONS: ${analysis.firDraft.sections}`);
    addBodyText("COMPLAINT NARRATIVE:");
    addBodyText(analysis.firDraft.narrative);
    addBodyText(`PRAYER: ${analysis.firDraft.prayer}`);
    y += 5;
  }

  // III. CHARGESHEET
  if (analysis.chargesheet) {
    addSubHeading("III. CHARGESHEET – U/S 173 CrPC");
    addBodyText(`ACCUSED DETAILS: ${analysis.chargesheet.accusedDetails}`);
    addBodyText(`OFFENCE SECTIONS: ${analysis.chargesheet.sections}`);
    addBodyText(`BRIEF FACTS: ${analysis.chargesheet.briefFacts}`);
    addBodyText("EVIDENCE LIST:");
    analysis.chargesheet.evidenceList.forEach(e => addBodyText(e, true));
    addBodyText("WITNESS LIST:");
    analysis.chargesheet.witnessList.forEach(w => addBodyText(w, true));
    addBodyText(`CONCLUSION: ${analysis.chargesheet.conclusion}`);
    y += 5;
  }

  // IV. COURT SPEAKING LINES
  if (analysis.speakingLines && analysis.speakingLines.length > 0) {
    addSubHeading("IV. COURT SPEAKING LINES");
    analysis.speakingLines.forEach(l => addBodyText(`"${l}"`, true));
    y += 5;
  }

  // V. DEFENSE STRATEGY
  addSubHeading("V. DEFENSE STRATEGY");
  addBodyText(analysis.defenseStrategy || "No defense strategy provided.");
  y += 5;

  // VI. PROSECUTION STRATEGY
  addSubHeading("VI. PROSECUTION STRATEGY");
  addBodyText(analysis.prosecutionStrategy || "No prosecution strategy provided.");
  y += 5;

  // VII. EVIDENCE ANALYSIS
  addSubHeading("VII. EVIDENCE ANALYSIS");
  analysis.evidenceAnalysis?.forEach(e => {
    addBodyText(`${e.point} [${e.strength}] - ${e.impact}`, true);
    if (e.admissibility) {
      doc.setFontSize(10);
      doc.setFont("helvetica", "italic");
      addBodyText(`Admissibility: ${e.admissibility}`, false);
      y += 2;
    }
  });
  y += 5;

  // VIII. CASE STRENGTH SCORE
  if (analysis.caseStrength) {
    addSubHeading("VIII. CASE STRENGTH SCORE");
    checkPageBreak(30);
    doc.setFillColor(245, 245, 245);
    doc.rect(margin, y, pageWidth - (margin * 2), 25, "F");
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 100, 200);
    doc.text(`SCORE: ${analysis.caseStrength.score}/10`, margin + 5, y + 10);
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    doc.setFont("helvetica", "normal");
    doc.text(`Success Probability: ${analysis.caseStrength.successProbability}`, margin + 5, y + 18);
    y += 28;
    addBodyText(`Reasoning: ${analysis.caseStrength.reasoning}`);
    addBodyText("Key Risks:");
    analysis.caseStrength.risks.forEach(r => addBodyText(r, true));
    y += 5;
  }

  // IX. FINAL LEGAL REPORT
  addSubHeading("IX. FINAL LEGAL REPORT");
  addBodyText(analysis.caseSnapshot || "No summary available.");
  y += 5;

  // Additional Sections
  if (analysis.coreLegalIngredients && analysis.coreLegalIngredients.length > 0) {
    addSubHeading("X. CORE LEGAL INGREDIENTS");
    analysis.coreLegalIngredients.forEach(i => addBodyText(i, true));
    y += 5;
  }

  if (analysis.nextSteps && analysis.nextSteps.length > 0) {
    addSubHeading("XI. PROCEDURE & NEXT STEPS");
    analysis.nextSteps.forEach(s => addBodyText(s, true));
    y += 5;
  }

  doc.save(`Government_Legal_Report_${(analysis.caseTitle || "Case").replace(/\s+/g, '_')}.pdf`);
}
