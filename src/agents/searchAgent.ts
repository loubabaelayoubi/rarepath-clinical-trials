import { fetchTrials, SEED_TRIALS, type Trial } from '../lib/trials';

export async function SearchAgent({
  disease,
  state
}: {
  disease: string;
  state?: string;
}): Promise<Trial[]> {
  console.log(`SearchAgent: Looking for trials for "${disease}" in state "${state}"`);

  let trials = await fetchTrials({ condition: disease, max: 8 });

  if (trials.length === 0) {
    console.log('SearchAgent: Using seed trials as fallback');
    trials = [...SEED_TRIALS];
  }

  const scoredTrials = trials.map(trial => {
    let score = 0;

    if (trial.locations && state) {
      const stateCode = `, ${state.toUpperCase()}`;
      const hasStateMatch = trial.locations.some(location =>
        location.toUpperCase().includes(stateCode)
      );
      if (hasStateMatch) {
        score += 2;
      }
    }

    if (trial.locations?.some(location => location.includes('United States'))) {
      score += 1;
    }

    return {
      ...trial,
      score
    };
  });

  const sortedTrials = scoredTrials.sort((a, b) => (b.score || 0) - (a.score || 0));
  const topTrials = sortedTrials.slice(0, 5);

  console.log(`SearchAgent: Returning ${topTrials.length} trials with scores:`,
    topTrials.map(t => ({ nctId: t.nctId, score: t.score })));

  return topTrials;
}
