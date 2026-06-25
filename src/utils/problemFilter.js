export function getRecommendedProblems(problems, solvedSet, targetRating, categoryStats) {
  const recommendations = {};

  for (const p of problems) {
    // Skip if problem has no rating or tags
    if (p.rating === undefined || p.rating === null || !p.tags || p.tags.length === 0) {
      continue;
    }

    const pId = `${p.contestId}-${p.index}`;
    const isSolved = solvedSet.has(pId);

    // Only recommend UNSOLVED problems
    if (isSolved) {
      continue;
    }

    for (const tag of p.tags) {
      const stats = categoryStats[tag];
      // Use the upgraded categoryRating if the category has been upgraded,
      // otherwise use the global targetRating.
      const activeRatingForTag = stats ? stats.displayRating : targetRating;

      if (p.rating === activeRatingForTag) {
        if (!recommendations[tag]) {
          recommendations[tag] = [];
        }
        recommendations[tag].push({
          ...p,
          contestId: p.contestId,
          index: p.index,
          name: p.name,
          rating: p.rating,
          tags: p.tags,
          url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`
        });
      }
    }
  }

  // Sort problems in each category by contestId descending (most recent first)
  for (const tag of Object.keys(recommendations)) {
    recommendations[tag].sort((a, b) => b.contestId - a.contestId);
  }

  return recommendations;
}
