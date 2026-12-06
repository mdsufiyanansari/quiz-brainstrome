import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { QuizContext } from "./contexts";

import questionsData from "../data/question.json";
import {
  computeAnalytics,
  filterQuestions,
  getTodayDateKey,
  seededShuffle,
  shuffleArray,
} from "../utils/quizUtils";
import {
  addQuizHistory,
  clearActiveSession,
  clearQuizHistory,
  getActiveSession,
  getBestScore,
  getBookmarks,
  getDailyStatus,
  getLeaderboard,
  getQuizHistory,
  getSoundMuted,
  resetAllProgress,
  saveActiveSession,
  saveBestScore,
  saveBookmarks,
  saveDailyStatus,
  saveSoundMuted,
  updateLeaderboard,
} from "../utils/storage";
import {
  playCompleteSound,
  playCorrectSound,
  playIncorrectSound,
  playTickSound,
} from "../utils/sound";
import { useToast } from "../hooks/useToast";

const DEFAULT_CONFIG = {
  category: "all",
  difficulty: "All Levels",
  questionCount: 10,
  timerSeconds: 30,
  order: "random",
  practiceMode: false,
  mode: "standard",
};

function prepareQuestions(list, order) {
  const ordered = order === "random" ? shuffleArray(list) : [...list];
  return ordered.map((q) => ({
    ...q,
    options: shuffleArray(q.options),
  }));
}

export function QuizProvider({ children }) {
  const { showToast } = useToast();

  // Restore saved in-progress session on initial mount if available
  const [initialSession] = useState(() => getActiveSession());

  const [questions, setQuestions] = useState(() => initialSession?.questions || []);
  const [currentIndex, setCurrentIndex] = useState(() => initialSession?.currentIndex || 0);
  const [answers, setAnswers] = useState(() => initialSession?.answers || []);
  const [skippedIds, setSkippedIds] = useState(() => initialSession?.skippedIds || []);
  const [markedIds, setMarkedIds] = useState(() => initialSession?.markedIds || []);
  const [seconds, setSeconds] = useState(() => initialSession?.seconds || 0);
  const [config, setConfig] = useState(() => initialSession?.config || DEFAULT_CONFIG);
  const [questionTimeLeft, setQuestionTimeLeft] = useState(() =>
    typeof initialSession?.questionTimeLeft === "number"
      ? initialSession.questionTimeLeft
      : DEFAULT_CONFIG.timerSeconds
  );
  const [running, setRunning] = useState(() => Boolean(initialSession?.running));
  const [completedResult, setCompletedResult] = useState(null);

  const [bestScore, setBestScore] = useState(() => getBestScore());
  const [history, setHistory] = useState(() => getQuizHistory());
  const [leaderboard, setLeaderboard] = useState(() => getLeaderboard());
  const [bookmarks, setBookmarks] = useState(() => getBookmarks());
  const [soundMuted, setSoundMuted] = useState(() => getSoundMuted());
  const [dailyStatus, setDailyStatus] = useState(() => getDailyStatus());

  const currentQuestion = questions[currentIndex] || null;

  const isCurrentQuestionAnswered = useMemo(() => {
    if (!currentQuestion) return false;
    return answers.some((item) => item.questionId === currentQuestion.id);
  }, [answers, currentQuestion]);

  const score = useMemo(() => {
    return answers.filter((item) => item.correct).length;
  }, [answers]);

  const analytics = useMemo(() => computeAnalytics(history), [history]);

  // Keep latest state in a ref for clean timer interval handling
  const liveRef = useRef({});
  useEffect(() => {
    liveRef.current = {
      questions,
      currentIndex,
      currentQuestion,
      answers,
      skippedIds,
      markedIds,
      seconds,
      questionTimeLeft,
      config,
      running,
      soundMuted,
      isCurrentQuestionAnswered,
    };
  });

  // Persist active quiz session to LocalStorage for seamless refresh resume
  useEffect(() => {
    if (!running || questions.length === 0) {
      return;
    }
    saveActiveSession({
      questions,
      currentIndex,
      answers,
      skippedIds,
      markedIds,
      seconds,
      questionTimeLeft,
      config,
      running: true,
      savedAt: Date.now(),
    });
  }, [
    running,
    questions,
    currentIndex,
    answers,
    skippedIds,
    markedIds,
    seconds,
    questionTimeLeft,
    config,
  ]);

  const finishQuiz = useCallback(
    (overrides = {}) => {
      const state = liveRef.current;
      const finalQuestions = overrides.questions || state.questions;
      const finalAnswers = overrides.answers || state.answers;
      const finalSkippedIds = overrides.skippedIds || state.skippedIds;
      const finalMarkedIds = overrides.markedIds || state.markedIds;
      const finalSeconds =
        typeof overrides.seconds === "number" ? overrides.seconds : state.seconds;
      const finalConfig = overrides.config || state.config;

      if (!finalQuestions.length) return null;

      const totalQuestions = finalQuestions.length;
      const correctAnswers = finalAnswers.filter((item) => item.correct).length;
      const incorrectAnswers = finalAnswers.filter((item) => !item.correct).length;
      const skippedQuestions = Math.max(0, totalQuestions - finalAnswers.length);
      const percentage = Math.round((correctAnswers / totalQuestions) * 100);
      const accuracy = finalAnswers.length
        ? Math.round((correctAnswers / finalAnswers.length) * 100)
        : 0;

      const breakdown = finalQuestions.map((q) => {
        const ans = finalAnswers.find((a) => a.questionId === q.id);
        return {
          questionId: q.id,
          category: q.category,
          difficulty: q.difficulty,
          correct: Boolean(ans?.correct),
          skipped: !ans,
        };
      });

      const entry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        category: finalConfig.category || "all",
        difficulty: finalConfig.difficulty || "All Levels",
        mode: finalConfig.mode || "standard",
        practiceMode: Boolean(finalConfig.practiceMode),
        totalQuestions,
        correctAnswers,
        incorrectAnswers,
        skippedQuestions,
        score: correctAnswers,
        percentage,
        accuracy,
        timeTaken: finalSeconds,
        completedAt: new Date().toISOString(),
        breakdown,
      };

      const resultSnapshot = {
        ...entry,
        questions: finalQuestions,
        answers: finalAnswers,
        skippedIds: finalSkippedIds,
        markedIds: finalMarkedIds,
        config: finalConfig,
      };

      setRunning(false);
      setCompletedResult(resultSnapshot);
      clearActiveSession();

      const updatedBest = saveBestScore(correctAnswers);
      setBestScore(updatedBest);

      const updatedHistory = addQuizHistory(entry);
      setHistory(updatedHistory);

      const updatedBoard = updateLeaderboard(entry);
      setLeaderboard(updatedBoard);

      if (finalConfig.mode === "daily") {
        const today = getTodayDateKey();
        const dailyPayload = {
          date: today,
          completed: true,
          score: correctAnswers,
          total: totalQuestions,
          percentage,
          timeTaken: finalSeconds,
        };
        saveDailyStatus(dailyPayload);
        setDailyStatus(dailyPayload);
      }

      playCompleteSound(state.soundMuted);
      return resultSnapshot;
    },
    []
  );

  // Quiz timer: elapsed clock + per-question countdown with auto-advance on expiry
  useEffect(() => {
    if (!running) return undefined;

    const timer = window.setInterval(() => {
      const state = liveRef.current;
      if (!state.running || !state.questions.length) return;

      const nextElapsed = state.seconds + 1;
      setSeconds(nextElapsed);

      if (state.config.practiceMode || state.isCurrentQuestionAnswered) {
        return;
      }

      const nextLeft = state.questionTimeLeft - 1;
      if (nextLeft > 0) {
        setQuestionTimeLeft(nextLeft);
        if (nextLeft <= 5) {
          playTickSound(state.soundMuted);
        }
        return;
      }

      // Time expired for current unanswered question
      const qId = state.currentQuestion?.id;
      const nextSkipped =
        qId && !state.skippedIds.includes(qId)
          ? [...state.skippedIds, qId]
          : state.skippedIds;
      setSkippedIds(nextSkipped);

      if (state.currentIndex < state.questions.length - 1) {
        setCurrentIndex(state.currentIndex + 1);
        setQuestionTimeLeft(state.config.timerSeconds);
        showToast("Time's up! Moved to next question.", "warning");
      } else {
        showToast("Time's up! Quiz completed.", "info");
        finishQuiz({
          skippedIds: nextSkipped,
          seconds: nextElapsed,
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running, finishQuiz, showToast]);

  const startQuiz = useCallback(
    ({
      category = "all",
      difficulty = "All Levels",
      questionCount = 10,
      timerSeconds = 30,
      order = "random",
      practiceMode = false,
      mode = "standard",
      customQuestions = null,
    } = {}) => {
      const pool = Array.isArray(customQuestions)
        ? customQuestions
        : filterQuestions(questionsData, { category, difficulty });

      if (pool.length === 0) {
        return false;
      }

      const preparedAll = prepareQuestions(pool, order);
      const limit =
        questionCount === "All"
          ? preparedAll.length
          : Math.min(Number(questionCount) || 10, preparedAll.length);
      const selectedQuestions = preparedAll.slice(0, limit);

      const nextConfig = {
        category,
        difficulty,
        questionCount,
        timerSeconds: Number(timerSeconds) || 30,
        order,
        practiceMode: Boolean(practiceMode),
        mode,
      };

      setQuestions(selectedQuestions);
      setCurrentIndex(0);
      setAnswers([]);
      setSkippedIds([]);
      setMarkedIds([]);
      setSeconds(0);
      setConfig(nextConfig);
      setQuestionTimeLeft(nextConfig.timerSeconds);
      setCompletedResult(null);
      setRunning(true);

      return true;
    },
    []
  );

  const startDailyChallenge = useCallback(() => {
    const todayKey = getTodayDateKey();
    const dailyPool = seededShuffle(questionsData, todayKey).slice(0, 10);
    return startQuiz({
      category: "all",
      difficulty: "All Levels",
      questionCount: 10,
      timerSeconds: 30,
      order: "sequential",
      practiceMode: false,
      mode: "daily",
      customQuestions: dailyPool,
    });
  }, [startQuiz]);

  const startRandomQuiz = useCallback(() => {
    return startQuiz({
      category: "all",
      difficulty: "All Levels",
      questionCount: 10,
      timerSeconds: 30,
      order: "random",
      practiceMode: false,
      mode: "random",
    });
  }, [startQuiz]);

  const startBookmarksQuiz = useCallback(() => {
    const saved = questionsData.filter((q) => bookmarks.includes(q.id));
    if (!saved.length) return false;
    return startQuiz({
      category: "all",
      difficulty: "All Levels",
      questionCount: "All",
      timerSeconds: 30,
      order: "random",
      practiceMode: true,
      mode: "bookmarks",
      customQuestions: saved,
    });
  }, [bookmarks, startQuiz]);

  const restartLastQuiz = useCallback(() => {
    const baseConfig = completedResult?.config || config;
    if (baseConfig.mode === "daily") {
      return startDailyChallenge();
    }
    if (baseConfig.mode === "bookmarks") {
      return startBookmarksQuiz();
    }
    return startQuiz(baseConfig);
  }, [completedResult, config, startDailyChallenge, startBookmarksQuiz, startQuiz]);

  const submitAnswer = useCallback(
    (option) => {
      if (!currentQuestion || !running) return false;

      const alreadyAnswered = answers.some(
        (item) => item.questionId === currentQuestion.id
      );
      if (alreadyAnswered) return false;

      const isCorrect = option === currentQuestion.answer;
      setAnswers((prev) => [
        ...prev,
        {
          questionId: currentQuestion.id,
          selected: option,
          correct: isCorrect,
        },
      ]);
      setSkippedIds((prev) => prev.filter((id) => id !== currentQuestion.id));

      if (isCorrect) {
        playCorrectSound(soundMuted);
      } else {
        playIncorrectSound(soundMuted);
      }

      return true;
    },
    [currentQuestion, running, answers, soundMuted]
  );

  const skipQuestion = useCallback(() => {
    if (!currentQuestion || !running) return false;

    const alreadyAnswered = answers.some(
      (item) => item.questionId === currentQuestion.id
    );
    if (alreadyAnswered) return false;

    const nextSkipped = skippedIds.includes(currentQuestion.id)
      ? skippedIds
      : [...skippedIds, currentQuestion.id];
    setSkippedIds(nextSkipped);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setQuestionTimeLeft(config.timerSeconds);
      showToast("Question skipped. You can return using Previous.", "info", 2000);
      return { moved: true, finished: false };
    }

    finishQuiz({ skippedIds: nextSkipped });
    return { moved: false, finished: true };
  }, [
    currentQuestion,
    running,
    answers,
    skippedIds,
    currentIndex,
    questions.length,
    config.timerSeconds,
    finishQuiz,
    showToast,
  ]);

  const nextQuestion = useCallback(() => {
    if (!running || !currentQuestion) return false;

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setQuestionTimeLeft(config.timerSeconds);
      return { moved: true, finished: false };
    }

    finishQuiz();
    return { moved: false, finished: true };
  }, [running, currentQuestion, currentIndex, questions.length, config.timerSeconds, finishQuiz]);

  const prevQuestion = useCallback(() => {
    if (!running || currentIndex <= 0) return false;
    setCurrentIndex((prev) => prev - 1);
    setQuestionTimeLeft(config.timerSeconds);
    return true;
  }, [running, currentIndex, config.timerSeconds]);

  const goToQuestion = useCallback(
    (index) => {
      if (!running || index < 0 || index >= questions.length) return false;
      setCurrentIndex(index);
      setQuestionTimeLeft(config.timerSeconds);
      return true;
    },
    [running, questions.length, config.timerSeconds]
  );

  const toggleMarkForReview = useCallback((questionId) => {
    setMarkedIds((prev) =>
      prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [...prev, questionId]
    );
  }, []);

  const toggleBookmark = useCallback(
    (questionId) => {
      setBookmarks((prev) => {
        const exists = prev.includes(questionId);
        const updated = saveBookmarks(
          exists ? prev.filter((id) => id !== questionId) : [...prev, questionId]
        );
        showToast(
          exists ? "Removed from bookmarks" : "Question bookmarked",
          "info",
          1800
        );
        return updated;
      });
    },
    [showToast]
  );

  const finishEarly = useCallback(() => {
    return finishQuiz();
  }, [finishQuiz]);

  const resetQuiz = useCallback(() => {
    setRunning(false);
    setQuestions([]);
    setCurrentIndex(0);
    setAnswers([]);
    setSkippedIds([]);
    setMarkedIds([]);
    setSeconds(0);
    setQuestionTimeLeft(DEFAULT_CONFIG.timerSeconds);
    clearActiveSession();
  }, []);

  const toggleSound = useCallback(() => {
    setSoundMuted((prev) => {
      const next = !prev;
      saveSoundMuted(next);
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    clearQuizHistory();
    setHistory([]);
    setLeaderboard({});
    showToast("Quiz history cleared", "info");
  }, [showToast]);

  const resetProgress = useCallback(() => {
    resetAllProgress();
    setBestScore(0);
    setHistory([]);
    setLeaderboard({});
    setBookmarks([]);
    setDailyStatus(null);
    setCompletedResult(null);
    resetQuiz();
    showToast("All progress has been reset", "info");
  }, [resetQuiz, showToast]);

  const value = {
    allQuestions: questionsData,
    questions,
    currentIndex,
    currentQuestion,
    answers,
    skippedIds,
    markedIds,
    seconds,
    questionTimeLeft,
    score,
    bestScore,
    history,
    leaderboard,
    bookmarks,
    analytics,
    soundMuted,
    dailyStatus,
    config,
    running,
    completedResult,
    isCurrentQuestionAnswered,

    startQuiz,
    startDailyChallenge,
    startRandomQuiz,
    startBookmarksQuiz,
    restartLastQuiz,
    submitAnswer,
    skipQuestion,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    toggleMarkForReview,
    toggleBookmark,
    finishEarly,
    resetQuiz,
    toggleSound,
    clearHistory,
    resetProgress,
  };

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}
