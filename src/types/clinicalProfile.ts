// Enhanced clinical patient profile with comprehensive medical data structure
// src/types/clinicalProfile.ts

export interface ClinicalPatientProfile {
    // Demographics
    ageYears?: number;
    sexAtBirth?: 'male' | 'female' | 'unknown';
    
    // Diagnosis
    diagnosis: string; // free text primary diagnosis
    diagnosisCodes?: {
      icd10?: string[];
      orpha?: string[]; // ORPHA codes for rare diseases
      omim?: string[];  // OMIM codes for genetic conditions
    };
    gene?: string; // mutated gene
    variantZygosity?: 'heterozygous' | 'homozygous' | 'compound_heterozygous' | 'unknown';
    diseaseStage?: 'early' | 'intermediate' | 'advanced' | 'unknown';
    
    // Performance Status
    performance?: {
      ECOG?: 0 | 1 | 2 | 3 | 4; // Eastern Cooperative Oncology Group
      Karnofsky?: number; // 0-100 scale
    };
    
    // Prior Therapy & Washout
    linesOfTherapy?: number; // number of prior treatment lines
    radiotherapyWithinDays?: number; // days since last radiation
    washoutDays?: number; // days since last systemic therapy
    priorTherapy?: 'unknown' | 'yes' | 'no'; // backward compatibility
    
    // Reproductive Status
    pregnant?: 'yes' | 'no' | 'unknown';
    lactating?: 'yes' | 'no' | 'unknown';
    contraception?: 'adequate' | 'inadequate' | 'not_applicable' | 'unknown';
    
    // Laboratory Values & Organ Function
    labs?: {
      // Hematology
      anc?: number; // Absolute neutrophil count (x10^9/L)
      platelets?: number; // (x10^9/L)
      hemoglobin?: number; // (g/dL)
      
      // Renal Function
      creatinineCl?: number; // Creatinine clearance (mL/min)
      eGFR?: number; // Estimated GFR (mL/min/1.73m²)
      
      // Hepatic Function
      ast?: number; // AST (U/L)
      alt?: number; // ALT (U/L)
      bilirubin?: number; // Total bilirubin (mg/dL)
      inr?: number; // International normalized ratio
      albumin?: number; // (g/dL)
      
      // Cardiac Function
      lvefPct?: number; // Left ventricular ejection fraction (%)
      qtcF?: number; // QTcF interval (ms)
    };
    
    // Infections
    hbv?: 'positive' | 'negative' | 'unknown'; // Hepatitis B
    hcv?: 'positive' | 'negative' | 'unknown'; // Hepatitis C
    hiv?: 'positive' | 'negative' | 'unknown'; // HIV
    
    // CNS & Comorbidities
    cnsMets?: 'yes' | 'no' | 'unknown'; // Central nervous system metastases
    seizures?: 'yes' | 'no' | 'unknown';
    
    // Concomitant Medications
    strongCYP3A?: 'yes' | 'no' | 'unknown'; // Strong CYP3A inhibitors/inducers
    anticoagulants?: 'yes' | 'no' | 'unknown';
    qtProlonging?: 'yes' | 'no' | 'unknown'; // QT-prolonging medications
    
    // Free-text contraindications for unusual cases
    contraindications?: string[];
    
    // Legacy fields for backward compatibility
    genotypeKnown?: 'unknown' | 'yes' | 'no';
  }
  
  // Criterion evaluation result
  export interface CriterionResult {
    intent: 'include' | 'exclude';
    criterion: string; // e.g., "age", "ECOG", "ANC"
    status: 'hit' | 'miss' | 'unknown';
    confidence: number; // 0-1
    extractedValue?: string; // What was found in the trial text
    patientValue?: any; // Patient's corresponding value
    reason: string; // Human readable explanation
  }
  
  // Enhanced eligibility decision with per-criterion breakdown
  export interface EnhancedEligibilityDecision {
    band: 'High' | 'Medium' | 'Low';
    score: number; // Calculated weighted score
    criteria: CriterionResult[]; // Per-criterion evaluation
    reasons: string[];
    uncertainties: string[];
    followUpQuestion?: string;
    hardFailures: CriterionResult[]; // Exclusion criteria that were met
  }