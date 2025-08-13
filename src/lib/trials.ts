<<<<<<< HEAD
export interface ClinicalTrial {
  id: string;
  title: string;
  description: string;
  state: string;
  phase: string;
  status: 'recruiting' | 'active' | 'completed' | 'suspended';
  condition: string;
  sponsor: string;
  location: {
    city: string;
    state: string;
    zipCode: string;
  };
  eligibility: {
    minAge: number;
    maxAge: number;
    gender: 'all' | 'male' | 'female';
    healthyVolunteers: boolean;
  };
  startDate: string;
  estimatedCompletion: string;
  contactInfo: {
    name: string;
    phone: string;
    email: string;
  };
}

export interface SearchCriteria {
  state?: string;
  condition?: string;
  phase?: string;
  status?: 'recruiting' | 'active' | 'completed' | 'suspended';
  minAge?: number;
  maxAge?: number;
  gender?: 'all' | 'male' | 'female';
  healthyVolunteers?: boolean;
}

export interface RankedTrial extends ClinicalTrial {
  relevanceScore: number;
}

const sampleTrials: ClinicalTrial[] = [
  {
    id: "NCT001",
    title: "Phase II Study of Novel Cancer Treatment",
    description: "A randomized controlled trial evaluating the efficacy of a new cancer treatment in patients with advanced solid tumors.",
    state: "California",
    phase: "Phase II",
    status: "recruiting",
    condition: "Cancer",
    sponsor: "Stanford University",
    location: {
      city: "Palo Alto",
      state: "California",
      zipCode: "94305"
    },
    eligibility: {
      minAge: 18,
      maxAge: 75,
      gender: "all",
      healthyVolunteers: false
    },
    startDate: "2024-01-15",
    estimatedCompletion: "2025-12-31",
    contactInfo: {
      name: "Dr. Sarah Johnson",
      phone: "(650) 555-0123",
      email: "sarah.johnson@stanford.edu"
    }
  },
  {
    id: "NCT002",
    title: "Diabetes Prevention Study",
    description: "A longitudinal study examining lifestyle interventions for preventing type 2 diabetes in high-risk individuals.",
    state: "New York",
    phase: "Phase III",
    status: "recruiting",
    condition: "Diabetes",
    sponsor: "Mount Sinai Health System",
    location: {
      city: "New York",
      state: "New York",
      zipCode: "10029"
    },
    eligibility: {
      minAge: 25,
      maxAge: 65,
      gender: "all",
      healthyVolunteers: true
    },
    startDate: "2024-03-01",
    estimatedCompletion: "2026-02-28",
    contactInfo: {
      name: "Dr. Michael Chen",
      phone: "(212) 555-0456",
      email: "michael.chen@mountsinai.org"
    }
  },
  {
    id: "NCT003",
    title: "Heart Disease Treatment Trial",
    description: "Evaluating a new cardiac intervention for patients with coronary artery disease.",
    state: "Texas",
    phase: "Phase II",
    status: "active",
    condition: "Heart Disease",
    sponsor: "Texas Heart Institute",
    location: {
      city: "Houston",
      state: "Texas",
      zipCode: "77030"
    },
    eligibility: {
      minAge: 40,
      maxAge: 80,
      gender: "all",
      healthyVolunteers: false
    },
    startDate: "2023-09-15",
    estimatedCompletion: "2025-09-14",
    contactInfo: {
      name: "Dr. Robert Martinez",
      phone: "(713) 555-0789",
      email: "robert.martinez@texasheart.org"
    }
  },
  {
    id: "NCT004",
    title: "Alzheimer's Disease Research Study",
    description: "A multi-center trial investigating a potential treatment for early-stage Alzheimer's disease.",
    state: "California",
    phase: "Phase I",
    status: "recruiting",
    condition: "Alzheimer's Disease",
    sponsor: "UC San Francisco",
    location: {
      city: "San Francisco",
      state: "California",
      zipCode: "94143"
    },
    eligibility: {
      minAge: 55,
      maxAge: 85,
      gender: "all",
      healthyVolunteers: false
    },
    startDate: "2024-02-01",
    estimatedCompletion: "2025-08-31",
    contactInfo: {
      name: "Dr. Lisa Wang",
      phone: "(415) 555-0321",
      email: "lisa.wang@ucsf.edu"
    }
  },
  {
    id: "NCT005",
    title: "Mental Health Intervention Study",
    description: "Examining the effectiveness of a new therapy approach for treating depression and anxiety.",
    state: "New York",
    phase: "Phase II",
    status: "recruiting",
    condition: "Mental Health",
    sponsor: "Columbia University",
    location: {
      city: "New York",
      state: "New York",
      zipCode: "10032"
    },
    eligibility: {
      minAge: 18,
      maxAge: 65,
      gender: "all",
      healthyVolunteers: false
    },
    startDate: "2024-01-10",
    estimatedCompletion: "2025-06-30",
    contactInfo: {
      name: "Dr. Amanda Thompson",
      phone: "(212) 555-0654",
      email: "amanda.thompson@columbia.edu"
    }
  }
];

/**
 * Search and rank clinical trials by state and other criteria
 * @param criteria - Search criteria including state, condition, phase, etc.
 * @param trials - Array of clinical trials to search (defaults to sample data)
 * @returns Array of ranked trials sorted by relevance score
 */
export function searchTrials(
  criteria: SearchCriteria,
  trials: ClinicalTrial[] = sampleTrials
): RankedTrial[] {
  let filteredTrials = trials.filter(trial => {
    if (criteria.state && trial.state.toLowerCase() !== criteria.state.toLowerCase()) {
      return false;
    }

    if (criteria.condition && !trial.condition.toLowerCase().includes(criteria.condition.toLowerCase())) {
      return false;
    }

    if (criteria.phase && trial.phase !== criteria.phase) {
      return false;
    }

    if (criteria.status && trial.status !== criteria.status) {
      return false;
    }

    if (criteria.minAge && trial.eligibility.maxAge < criteria.minAge) {
      return false;
    }
    if (criteria.maxAge && trial.eligibility.minAge > criteria.maxAge) {
      return false;
    }

    if (criteria.gender && criteria.gender !== 'all' && 
        trial.eligibility.gender !== 'all' && 
        trial.eligibility.gender !== criteria.gender) {
      return false;
    }

    if (criteria.healthyVolunteers !== undefined && 
        trial.eligibility.healthyVolunteers !== criteria.healthyVolunteers) {
      return false;
    }

    return true;
  });

  const rankedTrials: RankedTrial[] = filteredTrials.map(trial => {
    let score = 0;

    if (criteria.state && trial.state.toLowerCase() === criteria.state.toLowerCase()) {
      score += 50;
    }

    if (trial.status === 'recruiting') {
      score += 30;
    } else if (trial.status === 'active') {
      score += 20;
    } else if (trial.status === 'completed') {
      score += 5;
    }

    if (trial.phase === 'Phase III') {
      score += 25;
    } else if (trial.phase === 'Phase II') {
      score += 20;
    } else if (trial.phase === 'Phase I') {
      score += 15;
    }

    if (criteria.condition && trial.condition.toLowerCase().includes(criteria.condition.toLowerCase())) {
      score += 20;
    }

    if (criteria.minAge && criteria.maxAge) {
      const ageOverlap = Math.min(trial.eligibility.maxAge, criteria.maxAge) - 
                        Math.max(trial.eligibility.minAge, criteria.minAge);
      if (ageOverlap > 0) {
        score += 10;
      }
    }

    if (criteria.gender && (trial.eligibility.gender === 'all' || trial.eligibility.gender === criteria.gender)) {
      score += 5;
    }

    if (criteria.healthyVolunteers !== undefined && 
        trial.eligibility.healthyVolunteers === criteria.healthyVolunteers) {
      score += 5;
    }

    const startDate = new Date(trial.startDate);
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    if (startDate > oneYearAgo) {
      score += 5;
    }

    return {
      ...trial,
      relevanceScore: score
    };
  });

  return rankedTrials.sort((a, b) => b.relevanceScore - a.relevanceScore);
}

/**
 * Get all unique states from trials data
 * @param trials - Array of clinical trials
 * @returns Array of unique state names
 */
export function getAvailableStates(trials: ClinicalTrial[] = sampleTrials): string[] {
  const states = trials.map(trial => trial.state);
  return [...new Set(states)].sort();
}

/**
 * Get all unique conditions from trials data
 * @param trials - Array of clinical trials
 * @returns Array of unique condition names
 */
export function getAvailableConditions(trials: ClinicalTrial[] = sampleTrials): string[] {
  const conditions = trials.map(trial => trial.condition);
  return [...new Set(conditions)].sort();
}

/**
 * Get trials count by state
 * @param trials - Array of clinical trials
 * @returns Object with state names as keys and trial counts as values
 */
export function getTrialCountByState(trials: ClinicalTrial[] = sampleTrials): Record<string, number> {
  const stateCounts: Record<string, number> = {};
  
  trials.forEach(trial => {
    stateCounts[trial.state] = (stateCounts[trial.state] || 0) + 1;
  });
  
  return stateCounts;
}
||||||| (empty tree)
=======
export type Trial = {
  nctId: string;
  title: string;
  phase?: string;
  locations?: string[];
  minAgeYears?: number;
  maxAgeYears?: number;
  eligibilityText?: string;
  score?: number;
}

export const SEED_TRIALS: Trial[] = [
  {
    nctId: "NCT02534844",
    title: "Efficacy and Safety of Miglustat in Niemann-Pick Disease Type C",
    phase: "Phase 3",
    locations: ["Boston, MA", "New York, NY", "Los Angeles, CA"],
    minAgeYears: 2,
    maxAgeYears: 65,
    eligibilityText: "Inclusion Criteria: Confirmed genetic diagnosis of Niemann-Pick disease type C by molecular testing. No prior treatment with miglustat or cyclodextrin compounds. Adequate organ function as determined by laboratory tests.",
    score: 0
  },
  {
    nctId: "NCT03893071",
    title: "Arimoclomol in Niemann-Pick Disease Type C: Long-term Safety Study",
    phase: "Phase 2/3",
    locations: ["San Francisco, CA", "Chicago, IL", "Houston, TX"],
    minAgeYears: 4,
    maxAgeYears: 70,
    eligibilityText: "Inclusion Criteria: Molecular confirmation of NPC1 or NPC2 mutations. Treatment-naïve patients or those with stable disease on current therapy. Ability to comply with study procedures.",
    score: 0
  },
  {
    nctId: "NCT04860258",
    title: "Natural History Study of Niemann-Pick Disease Type C",
    phase: "Observational",
    locations: ["Baltimore, MD", "Denver, CO", "Seattle, WA"],
    minAgeYears: 0,
    maxAgeYears: 80,
    eligibilityText: "Inclusion Criteria: Clinical diagnosis of Niemann-Pick disease type C confirmed by genetic testing or biochemical analysis. All disease stages welcome. No previous therapy excluded.",
    score: 0
  }
];

interface ClinicalTrialsResponse {
  studies?: Array<{
    protocolSection?: {
      identificationModule?: {
        nctId?: string;
        briefTitle?: string;
      };
      designModule?: {
        phases?: string[];
      };
      contactsLocationsModule?: {
        locations?: Array<{
          facility?: string;
          city?: string;
          state?: string;
          country?: string;
        }>;
      };
      eligibilityModule?: {
        eligibilityCriteria?: string;
        minimumAge?: string;
        maximumAge?: string;
      };
    };
  }>;
}

function parseAge(ageString?: string): number | undefined {
  if (!ageString) return undefined;
  const match = ageString.match(/(\d+)/);
  return match ? parseInt(match[1]) : undefined;
}

function normalizeStudy(study: any): Trial | null {
  const protocol = study.protocolSection;
  if (!protocol?.identificationModule?.nctId) return null;

  const identification = protocol.identificationModule;
  const design = protocol.designModule;
  const contacts = protocol.contactsLocationsModule;
  const eligibility = protocol.eligibilityModule;

  const locations: string[] = [];
  if (contacts?.locations) {
    for (const loc of contacts.locations) {
      if (loc.city && loc.state) {
        locations.push(`${loc.city}, ${loc.state}`);
      }
    }
  }

  return {
    nctId: identification.nctId,
    title: identification.briefTitle || "Untitled Study",
    phase: design?.phases?.[0],
    locations: locations.length > 0 ? locations : undefined,
    minAgeYears: parseAge(eligibility?.minimumAge),
    maxAgeYears: parseAge(eligibility?.maximumAge),
    eligibilityText: eligibility?.eligibilityCriteria,
    score: 0
  };
}

export async function fetchTrials({
  condition,
  country = "United States",
  max = 8
}: {
  condition: string;
  country?: string;
  max?: number;
}): Promise<Trial[]> {
  const encodedCondition = encodeURIComponent(condition);
  const encodedCountry = encodeURIComponent(country);
  
  const baseUrl = `https://clinicaltrials.gov/api/v2/studies?query.term=${encodedCondition}&filter.locationCountry=${encodedCountry}&pageSize=${max}`;
  
  try {
    console.log('Attempting direct API call...');
    const response = await fetch(baseUrl);
    
    if (response.ok) {
      const data: ClinicalTrialsResponse = await response.json();
      const trials = data.studies?.map(normalizeStudy).filter((t): t is Trial => t !== null) || [];
      console.log(`Direct API returned ${trials.length} trials`);
      return trials;
    }
  } catch (error) {
    console.log('Direct API failed, trying CORS proxy...');
  }

  try {
    const proxyUrl = `https://cors.isomorphic-git.org/${baseUrl}`;
    const response = await fetch(proxyUrl);
    
    if (response.ok) {
      const data: ClinicalTrialsResponse = await response.json();
      const trials = data.studies?.map(normalizeStudy).filter((t): t is Trial => t !== null) || [];
      console.log(`CORS proxy returned ${trials.length} trials`);
      return trials;
    }
  } catch (error) {
    console.log('CORS proxy also failed');
  }

  console.log('Both API calls failed, returning empty array');
  return [];
}
>>>>>>> fbeb204 (rarepath-app from Devin)
