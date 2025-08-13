// src/agents/searchAgent.ts - FIXED: No fallback to demo seeds

import { fetchTrialsReal } from '../lib/ctgov';
import { type Trial } from '../lib/trials';

// Create a type that extends Trial with a score property
type ScoredTrial = Trial & { score: number };

export async function SearchAgent({
  disease,
  state
}: {
  disease: string;
  state?: string;
}): Promise<Trial[]> {
  console.log(`SearchAgent called for disease: "${disease}", state: "${state}"`);
  
  try {
    // Fetch from live API only - no fallback to seeds
    const fromApi = await fetchTrialsReal({ 
      condition: disease, 
      state, 
      max: 25 
    });

    console.log(`API returned ${fromApi.length} trials`);

    // If no trials found, return empty array (let UI handle the messaging)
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
    // On API error, return empty array rather than seeds
    return [];
  }
}