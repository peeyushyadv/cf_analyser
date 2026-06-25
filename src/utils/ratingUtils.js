export function getRankInfo(rating) {
  if (rating === undefined || rating === null) {
    return { title: 'Unrated', color: '#cccccc', className: 'rank-unrated' };
  }
  if (rating < 1200) {
    return { title: 'Newbie', color: '#808080', className: 'rank-newbie' };
  }
  if (rating < 1400) {
    return { title: 'Pupil', color: '#008000', className: 'rank-pupil' };
  }
  if (rating < 1600) {
    return { title: 'Specialist', color: '#03a89e', className: 'rank-specialist' };
  }
  if (rating < 1900) {
    return { title: 'Expert', color: '#0000ff', className: 'rank-expert' };
  }
  if (rating < 2100) {
    return { title: 'Candidate Master', color: '#aa00aa', className: 'rank-candidate-master' };
  }
  if (rating < 2300) {
    return { title: 'Master', color: '#ff8c00', className: 'rank-master' };
  }
  if (rating < 2400) {
    return { title: 'International Master', color: '#ff8c00', className: 'rank-international-master' };
  }
  if (rating < 2600) {
    return { title: 'Grandmaster', color: '#ff0000', className: 'rank-grandmaster' };
  }
  if (rating < 3000) {
    return { title: 'International Grandmaster', color: '#ff0000', className: 'rank-international-grandmaster' };
  }
  return { title: 'Legendary Grandmaster', color: '#ff0000', className: 'rank-legendary-grandmaster' };
}

export function getSolvedProblems(submissions) {
  const solved = new Set();
  if (!submissions) return solved;
  for (const sub of submissions) {
    if (sub.verdict === 'OK' && sub.problem) {
      const problemId = `${sub.problem.contestId}-${sub.problem.index}`;
      solved.add(problemId);
    }
  }
  return solved;
}

export function calculateTargetRating(userRating, solvedSet, problems) {
  const ratingVal = userRating || 800; // default 800 if unrated
  let baseTarget = Math.floor(ratingVal / 100) * 100 + 100;
  if (baseTarget < 800) baseTarget = 800;
  if (baseTarget > 3500) baseTarget = 3500; // CF ratings cap out

  // Find all problems in problemset at baseTarget
  const problemsAtBase = problems.filter(p => p.rating === baseTarget);
  const totalAtBase = problemsAtBase.length;

  if (totalAtBase === 0) {
    return {
      baseTarget,
      finalTarget: baseTarget,
      solvedAtBase: 0,
      totalAtBase: 0,
      ratio: 0,
      isUpgraded: false,
      solvedAtFinal: 0,
      totalAtFinal: 0
    };
  }

  // Count how many of these baseTarget problems are solved by the user
  let solvedAtBase = 0;
  for (const p of problemsAtBase) {
    const pId = `${p.contestId}-${p.index}`;
    if (solvedSet.has(pId)) {
      solvedAtBase++;
    }
  }

  const ratio = solvedAtBase / totalAtBase;
  const isUpgraded = ratio > 0.40;
  const finalTarget = isUpgraded ? baseTarget + 100 : baseTarget;

  // Compute stats at final target rating
  let solvedAtFinal = solvedAtBase;
  let totalAtFinal = totalAtBase;

  if (isUpgraded) {
    const problemsAtFinal = problems.filter(p => p.rating === finalTarget);
    totalAtFinal = problemsAtFinal.length;
    solvedAtFinal = 0;
    for (const p of problemsAtFinal) {
      const pId = `${p.contestId}-${p.index}`;
      if (solvedSet.has(pId)) {
        solvedAtFinal++;
      }
    }
  }

  return {
    baseTarget,
    finalTarget,
    solvedAtBase,
    totalAtBase,
    ratio,
    isUpgraded,
    solvedAtFinal,
    totalAtFinal
  };
}

export function calculateCategoryStats(targetRating, solvedSet, problems) {
  // Collect all unique tags and count stats per tag at the targetRating
  const tagStats = {};

  for (const p of problems) {
    if (p.rating !== targetRating || !p.tags || p.tags.length === 0) {
      continue;
    }

    const pId = `${p.contestId}-${p.index}`;
    const isSolved = solvedSet.has(pId);

    for (const tag of p.tags) {
      if (!tagStats[tag]) {
        tagStats[tag] = {
          solvedCount: 0,
          totalCount: 0
        };
      }
      tagStats[tag].totalCount++;
      if (isSolved) {
        tagStats[tag].solvedCount++;
      }
    }
  }

  // Determine upgrade per category
  const categories = {};
  for (const [tag, stats] of Object.entries(tagStats)) {
    const ratio = stats.totalCount > 0 ? stats.solvedCount / stats.totalCount : 0;
    const isUpgraded = ratio > 0.40;
    categories[tag] = {
      tag,
      solvedCount: stats.solvedCount,
      totalCount: stats.totalCount,
      ratio,
      isUpgraded,
      displayRating: isUpgraded ? targetRating + 100 : targetRating
    };
  }

  return categories;
}
