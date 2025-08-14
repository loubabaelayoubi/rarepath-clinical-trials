// Advanced EligibilityAgent 

import { Trial } from '../lib/trials';
import { ClinicalPatientProfile, EnhancedEligibilityDecision, CriterionResult } from '../types/clinicalProfile';
import { CRITERION_CATALOG, getHighestPriorityUnknown } from '../lib/criterionCatalog';

export function EnhancedEligibilityAgent(
  patient: ClinicalPatientProfile, 
  trial: Trial
): EnhancedEligibilityDecision {
  const eligibilityText = trial.eligibilityText?.toLowerCase() || "";
  const criteria: CriterionResult[] = [];
  const hardFailures: CriterionResult[] = [];
  
  console.log(`Enhanced EligibilityAgent for ${trial.nctId}`);
  
  for (const criterion of CRITERION_CATALOG) {
    const hasPattern = criterion.patterns.some(pattern => pattern.test(eligibilityText));
    
    if (hasPattern) {
      const extracted = criterion.extractor(eligibilityText);
      
      if (extracted) {
        const result = criterion.evaluator(extracted, patient);
        criteria.push(result);
        
        if (result.intent === 'exclude' && result.status === 'hit') {
          hardFailures.push(result);
        }
      }
    }
  }
  
  const score = calculateEligibilityScore(criteria);
  
  let band: 'High' | 'Medium' | 'Low';
  if (hardFailures.length > 0) {
    band = 'Low'; 
  } else if (score >= 12) {
    band = 'High';
  } else if (score >= 7) {
    band = 'Medium';
  } else {
    band = 'Low';
  }
  
  const reasons = generateReasons(criteria.filter(c => c.status === 'hit'));
  const uncertainties = generateUncertainties(criteria.filter(c => c.status === 'unknown'));
  
  const highestPriorityUnknown = getHighestPriorityUnknown(criteria);
  const followUpQuestion = generateFollowUpQuestion(highestPriorityUnknown);
  
  console.log(`  Score: ${score}, Band: ${band}, Criteria evaluated: ${criteria.length}`);
  
  return {
    band,
    score,
    criteria,
    reasons,
    uncertainties,
    followUpQuestion,
    hardFailures
  };
}

function calculateEligibilityScore(criteria: CriterionResult[]): number {
  let score = 0;
  
  for (const criterion of criteria) {
    if (criterion.intent === 'include') {
      if (criterion.status === 'hit') {
        score += 2 * criterion.confidence; 
      } else if (criterion.status === 'unknown') {
        score += 1 * criterion.confidence; 
      }
    } else if (criterion.intent === 'exclude') {
      if (criterion.status === 'miss') {
        score += 1 * criterion.confidence; 
      } else if (criterion.status === 'unknown') {
        score += 0.5 * criterion.confidence; 
      } else if (criterion.status === 'hit') {
        return -Infinity; 
      }
    }
  }
  
  return score;
}

function generateReasons(hitCriteria: CriterionResult[]): string[] {
  const reasons: string[] = [];
  
  const inclusionHits = hitCriteria.filter(c => c.intent === 'include');
  const exclusionMisses = hitCriteria.filter(c => c.intent === 'exclude' && c.status === 'miss');
  
  for (const criterion of inclusionHits.slice(0, 3)) { 
    reasons.push(formatReasonText(criterion));
  }
  
  for (const criterion of exclusionMisses.slice(0, 2)) { 
    reasons.push(formatReasonText(criterion));
  }
  
  return reasons;
}

function generateUncertainties(unknownCriteria: CriterionResult[]): string[] {
  const uncertainties: string[] = [];
  
  const sorted = unknownCriteria.sort((a, b) => {
    const aPriority = CRITERION_CATALOG.find(c => c.id === a.criterion)?.priority || 0;
    const bPriority = CRITERION_CATALOG.find(c => c.id === b.criterion)?.priority || 0;
    return bPriority - aPriority;
  });
  
  for (const criterion of sorted.slice(0, 3)) { 
    uncertainties.push(formatUncertaintyText(criterion));
  }
  
  return uncertainties;
}

function formatReasonText(criterion: CriterionResult): string {
  switch (criterion.criterion) {
    case 'age':
      return `Age meets trial requirements (${criterion.patientValue} years)`;
    case 'ecog':
      return `Performance status acceptable (ECOG ${criterion.patientValue})`;
    case 'anc':
      return `Blood counts adequate (ANC ${criterion.patientValue} ×10^9/L)`;
    case 'genetic':
      return `Genetic diagnosis confirmed as required`;
    case 'prior_therapy_exclusion':
      return `Treatment-naive status matches trial requirements`;
    case 'pregnancy_exclusion':
      return `Not pregnant, meets safety requirements`;
    default:
      return criterion.reason;
  }
}

function formatUncertaintyText(criterion: CriterionResult): string {
  switch (criterion.criterion) {
    case 'age':
      return `Age requirements need verification`;
    case 'ecog':
      return `Performance status assessment needed`;
    case 'anc':
      return `Recent blood count results required`;
    case 'genetic':
      return `Genetic confirmation status unclear`;
    case 'prior_therapy_exclusion':
      return `Prior treatment history needs clarification`;
    case 'pregnancy_exclusion':
      return `Pregnancy status needs verification`;
    default:
      return `${criterion.criterion} needs clarification`;
  }
}

function generateFollowUpQuestion(highestPriorityUnknown: CriterionResult | null): string | undefined {
  if (!highestPriorityUnknown) return undefined;
  
  switch (highestPriorityUnknown.criterion) {
    case 'age':
      return "What is the patient's current age?";
    case 'ecog':
      return "What is the patient's ECOG performance status (0-4 scale)?";
    case 'anc':
      return "What is the patient's most recent absolute neutrophil count (ANC)?";
    case 'genetic':
      return "Has the genetic diagnosis been confirmed by molecular testing?";
    case 'prior_therapy_exclusion':
      return "Has the patient received any prior disease-specific therapy?";
    case 'pregnancy_exclusion':
      return "Is the patient currently pregnant?";
    default:
      return `Please provide information about ${highestPriorityUnknown.criterion}`;
  }
}

export function convertLegacyPatientInput(legacy: {
  ageYears?: number;
  genotypeKnown?: "unknown" | "yes" | "no";
  priorTherapy?: "unknown" | "yes" | "no";
}): ClinicalPatientProfile {
  return {
    ageYears: legacy.ageYears,
    genotypeKnown: legacy.genotypeKnown,
    priorTherapy: legacy.priorTherapy,
    diagnosis: "", 
    performance: {},
    labs: {},
    contraindications: []
  };
}

export function EligibilityAgentV2(
  patient: ClinicalPatientProfile | any, 
  trial: Trial
): EnhancedEligibilityDecision {
  const clinicalProfile: ClinicalPatientProfile = patient.diagnosis !== undefined 
    ? patient as ClinicalPatientProfile
    : convertLegacyPatientInput(patient);
  
  return EnhancedEligibilityAgent(clinicalProfile, trial);
}