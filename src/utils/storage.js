const KEYS = {
  BEST_SCORE: "brainstorm-best-score",
  HISTORY: "brainstorm-quiz-history",
  LEADERBOARD: "brainstorm-leaderboard",
  BOOKMARKS: "brainstorm-bookmarks",
  ACTIVE_SESSION: "brainstorm-active-session",
  THEME: "brainstorm-theme",
  SOUND_MUTED: "brainstorm-sound-muted",
  DAILY_CHALLENGE: "brainstorm-daily-challenge",
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

export function getBestScore() {
  try {
    const raw = localStorage.getItem(KEYS.BEST_SCORE);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score) {
  const numericScore = Number(score);
  const safeScore = Number.isFinite(numericScore) && numericScore >= 0 ? numericScore : 0;
  const best = Math.max(getBestScore(), safeScore);
  try {
    localStorage.setItem(KEYS.BEST_SCORE, String(best));
  } catch {
    // Ignore storage errors
  }
  return best;
}

export function getQuizHistory() {
  const data = readStorage(KEYS.HISTORY, []);
  return Array.isArray(data) ? data : [];
}

export function addQuizHistory(entry) {
  const current = getQuizHistory();
  const updated = [entry, ...current].slice(0, 50);
  writeStorage(KEYS.HISTORY, updated);
  return updated;
}

export function clearQuizHistory() {
  writeStorage(KEYS.HISTORY, []);
  writeStorage(KEYS.LEADERBOARD, {});
  return [];
}

export function getLeaderboard() {
  const data = readStorage(KEYS.LEADERBOARD, {});
  return data && typeof data === "object" && !Array.isArray(data) ? data : {};
}

export function updateLeaderboard(entry) {
  const board = getLeaderboard();
  const categoryKey = entry.category || "all";
  const existing = Array.isArray(board[categoryKey]) ? board[categoryKey] : [];
  const nextList = [
    ...existing,
    {
      id: entry.id,
      category: categoryKey,
      difficulty: entry.difficulty,
      score: entry.correctAnswers,
      total: entry.totalQuestions,
      percentage: entry.percentage,
      timeTaken: entry.timeTaken,
      completedAt: entry.completedAt,
      mode: entry.mode,
    },
  ]
    .sort((a, b) => {
      if (b.percentage !== a.percentage) return b.percentage - a.percentage;
      if (b.score !== a.score) return b.score - a.score;
      return a.timeTaken - b.timeTaken;
    })
    .slice(0, 5);

  const updated = { ...board, [categoryKey]: nextList };
  writeStorage(KEYS.LEADERBOARD, updated);
  return updated;
}

export function getBookmarks() {
  const data = readStorage(KEYS.BOOKMARKS, []);
  return Array.isArray(data) ? data : [];
}

export function saveBookmarks(ids) {
  const unique = [...new Set(ids)];
  writeStorage(KEYS.BOOKMARKS, unique);
  return unique;
}

export function getActiveSession() {
  const session = readStorage(KEYS.ACTIVE_SESSION, null);
  if (!session || !Array.isArray(session.questions) || session.questions.length === 0) {
    return null;
  }
  return session;
}

export function saveActiveSession(session) {
  writeStorage(KEYS.ACTIVE_SESSION, session);
}

export function clearActiveSession() {
  removeStorage(KEYS.ACTIVE_SESSION);
}

export function getTheme() {
  try {
    const saved = localStorage.getItem(KEYS.THEME);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Ignore storage errors
  }
  return "dark";
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // Ignore storage errors
  }
}

export function getSoundMuted() {
  return Boolean(readStorage(KEYS.SOUND_MUTED, false));
}

export function saveSoundMuted(muted) {
  writeStorage(KEYS.SOUND_MUTED, Boolean(muted));
}

export function getDailyStatus() {
  return readStorage(KEYS.DAILY_CHALLENGE, null);
}

export function saveDailyStatus(status) {
  writeStorage(KEYS.DAILY_CHALLENGE, status);
}

export function resetAllProgress() {
  removeStorage(KEYS.BEST_SCORE);
  removeStorage(KEYS.HISTORY);
  removeStorage(KEYS.LEADERBOARD);
  removeStorage(KEYS.BOOKMARKS);
  removeStorage(KEYS.ACTIVE_SESSION);
  removeStorage(KEYS.DAILY_CHALLENGE);
}
