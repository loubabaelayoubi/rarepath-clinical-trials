// Enhanced SearchAgent with PubMed integration
// src/agents/searchAgent.ts

import { fetchTrialsReal } from '../lib/ctgov';
import { pubmedAgent } from './pubmedAgent';
import { type Trial } from '../lib/trials';
import { type PubMedSearchResult } from '../lib/pubmed';

// Enhanced trial result with research data
export interface EnhancedSearchResult {
  trials: Trial[];
  publications: PubMedSearchResult;
  enrichedTrials: any[]; // Will be populated after enrichment
}

// Create a type that extends Trial with a score property
type ScoredTrial = Trial & { score: number };

export async function SearchAgent({
  disease,
  state,
  includePubMed = true
}: {
  disease: string;
  state?: string;
  includePubMed?: boolean;
}): Promise<Trial[]> {
  console.log(`SearchAgent called for disease: "${disease}", state: "${state}", includePubMed: ${includePubMed}`);
  
  try {
    // Fetch from live ClinicalTrials.gov API
    const fromApi = await fetchTrialsReal({ 
      condition: disease, 
      state, 
      max: 25 
    });

    console.log(`ClinicalTrials.gov returned ${fromApi.length} trials`);

    // If no trials found, return empty array
    if (fromApi.length === 0) {
      console.log(`No trials found for condition: "${disease}" in state: "${state || 'any'}"`);
      return [];
    }

    // Score trials based on location relevance
    const scored: ScoredTrial[] = fromApi.map(t => {
      let score = 0;
      
      // Higher score for matching state/country
      if (state && t.locations?.some(l => 
        l.toUpperCase().includes(`, ${state.toUpperCase()}`) ||
        l.toUpperCase().includes(`${state.toUpperCase()},`) ||
        l.toUpperCase().includes(`${state.toUpperCase()} `) ||
        l.toUpperCase().includes(`${state.toUpperCase()}`)
      )) {
        score += 3;
      }
      
      // Bonus for US locations (if no state specified or state is US-related)
      if (!state || ['US', 'USA', 'UNITED STATES'].includes(state.toUpperCase())) {
        if (t.locations?.some(l => /United States/i.test(l))) {
          score += 1;
        }
      }
      
      // Bonus for recruiting status (if available)
      if (t.status && /recruiting|active|enrolling/i.test(t.status)) {
        score += 1;
      }
      
      // Small bonus for having eligibility text (indicates richer data)
      if (t.eligibilityText && t.eligibilityText.length > 50) {
        score += 0.5;
      }

      return { ...t, score };
    });

    // Sort by score descending and return top 10
    const sorted = scored.sort((a, b) => b.score - a.score);
    const result = sorted.slice(0, 10);
    
    console.log(`Returning ${result.length} scored trials. Top scores:`, 
      result.slice(0, 3).map(t => ({ nctId: t.nctId, score: t.score, title: t.title.substring(0, 50) + '...' }))
    );

    // Return as Trial[] (remove the score property for the return type)
    return result.map(({ score, ...trial }) => trial);
    
  } catch (error) {
    console.error('SearchAgent error:', error);
    return [];
  }
}

// New enhanced search function that includes PubMed data
export async function EnhancedSearchAgent({
  disease,
  state
}: {
  disease: string;
  state?: string;
}): Promise<EnhancedSearchResult> {
  console.log(`EnhancedSearchAgent called for: "${disease}"`);
  
  try {
    // Search both ClinicalTrials.gov and PubMed in parallel
    const [trials, publications] = await Promise.all([
      SearchAgent({ disease, state, includePubMed: false }),
      pubmedAgent.searchResearchByCondition(disease, 20)
    ]);
    
    console.log(`Enhanced search found: ${trials.length} trials, ${publications.articles.length} publications`);
    
    // Enrich trials with publication data
    let enrichedTrials: any[] = [];
    if (trials.length > 0) {
      enrichedTrials = await pubmedAgent.enrichTrialsWithPublications(trials);
      console.log(`Enriched ${enrichedTrials.length} trials with publication data`);
    }
    
    return {
      trials,
      publications,
      enrichedTrials
    };
  } catch (error) {
    console.error('EnhancedSearchAgent error:', error);
    return {
      trials: [],
      publications: { articles: [], totalCount: 0, query: disease },
      enrichedTrials: []
    };
  }
}