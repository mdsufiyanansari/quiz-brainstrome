export function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededShuffle(items, seedString) {
  let state = hashSeed(String(seedString)) || 1;
  const nextRand = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getTodayDateKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatTime(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, "0");
  const seconds = String(safeSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function filterQuestions(questions, { category = "all", difficulty = "All Levels" } = {}) {
  return questions.filter((question) => {
    const categoryMatch =
      category === "all" ||
      question.category?.toLowerCase() === String(category).toLowerCase();
    const difficultyMatch =
      difficulty === "All Levels" ||
      question.difficulty?.toLowerCase() === String(difficulty).toLowerCase();
    return categoryMatch && difficultyMatch;
  });
}

export function getPerformanceMeta(percentage) {
  if (percentage >= 90) {
    return {
      title: "Extraordinary Mastery!",
      subtitle: "You crushed this round with top-tier precision.",
      badge: "Grandmaster",
      tone: "emerald",
    };
  }
  if (percentage >= 75) {
    return {
      title: "Great Job!",
      subtitle: "Strong command of the topic. Keep sharpening your edge.",
      badge: "Sharp Mind",
      tone: "violet",
    };
  }
  if (percentage >= 50) {
    return {
      title: "Solid Effort!",
      subtitle: "Good foundation. Review the explanations to boost your score.",
      badge: "Rising Learner",
      tone: "amber",
    };
  }
  return {
    title: "Keep Practicing!",
    subtitle: "Every missed question is a lesson learned. Try another round!",
    badge: "Challenger",
    tone: "rose",
  };
}

export function computeAnalytics(history) {
  const safeHistory = Array.isArray(history) ? history : [];
  let totalCorrect = 0;
  let totalQuestions = 0;
  let totalAttempted = 0;

  const categoryMap = {};
  const difficultyMap = {
    Easy: { difficulty: "Easy", quizzes: 0, correct: 0, total: 0 },
    Medium: { difficulty: "Medium", quizzes: 0, correct: 0, total: 0 },
    Hard: { difficulty: "Hard", quizzes: 0, correct: 0, total: 0 },
  };

  for (const item of safeHistory) {
    const qTotal = Number(item.totalQuestions) || 0;
    const qCorrect = Number(item.correctAnswers) || 0;
    const qSkipped = Number(item.skippedQuestions) || 0;
    const qAttempted = Math.max(0, qTotal - qSkipped);

    totalCorrect += qCorrect;
    totalQuestions += qTotal;
    totalAttempted += qAttempted;

    // Track per-question breakdown when available so mixed quizzes contribute accurately
    if (Array.isArray(item.breakdown) && item.breakdown.length > 0) {
      for (const b of item.breakdown) {
        if (b.category) {
          if (!categoryMap[b.category]) {
            categoryMap[b.category] = { category: b.category, correct: 0, total: 0 };
          }
          categoryMap[b.category].total += 1;
          if (b.correct) categoryMap[b.category].correct += 1;
        }
        if (b.difficulty && difficultyMap[b.difficulty]) {
          difficultyMap[b.difficulty].total += 1;
          if (b.correct) difficultyMap[b.difficulty].correct += 1;
        }
      }
    } else {
      const cat = item.category || "all";
      if (cat !== "all") {
        if (!categoryMap[cat]) {
          categoryMap[cat] = { category: cat, correct: 0, total: 0 };
        }
        categoryMap[cat].total += qTotal;
        categoryMap[cat].correct += qCorrect;
      }
      if (item.difficulty && difficultyMap[item.difficulty]) {
        difficultyMap[item.difficulty].total += qTotal;
        difficultyMap[item.difficulty].correct += qCorrect;
      }
    }

    if (item.difficulty && difficultyMap[item.difficulty]) {
      difficultyMap[item.difficulty].quizzes += 1;
    }
  }

  const categoryStats = Object.values(categoryMap)
    .map((c) => ({
      ...c,
      accuracy: c.total ? Math.round((c.correct / c.total) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  const difficultyStats = Object.values(difficultyMap).map((d) => ({
    ...d,
    accuracy: d.total ? Math.round((d.correct / d.total) * 100) : 0,
  }));

  return {
    totalQuizzes: safeHistory.length,
    totalQuestions,
    totalAttempted,
    totalCorrect,
    overallAccuracy: totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
    categoryStats,
    difficultyStats,
  };
}