import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock3, Infinity as InfinityIcon, Layers, Shuffle, SlidersHorizontal } from "lucide-react";

import categories from "../data/categories.json";
import settings from "../data/settings.json";

import Hero from "../components/Hero";
import CategoryCard from "../components/CategoryCard";
import QuizCard from "../components/QuizCard";
import StatsDashboard from "../components/StatsDashboard";

import { useQuiz } from "../hooks/useQuiz";
import { useToast } from "../hooks/useToast";
import { filterQuestions, getTodayDateKey } from "../utils/quizUtils";

export default function Home() {
  const [category, setCategory] = useState("all");
  const [difficulty, setDifficulty] = useState("All Levels");
  const [questionCount, setQuestionCount] = useState(settings.questionsPerQuiz || 10);
  const [timerSeconds, setTimerSeconds] = useState(settings.defaultTimerSeconds || 30);
  const [practiceMode, setPracticeMode] = useState(false);
  const [order, setOrder] = useState("random");

  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    allQuestions,
    bestScore,
    history,
    analytics,
    dailyStatus,
    running,
    questions,
    startQuiz,
    startDailyChallenge,
    startRandomQuiz,
  } = useQuiz();

  // Available questions matching current category + difficulty
  const filteredQuestions = useMemo(() => {
    return filterQuestions(allQuestions, { category, difficulty });
  }, [allQuestions, category, difficulty]);

  const availableCount = filteredQuestions.length;
  const plannedCount =
    questionCount === "All"
      ? availableCount
      : Math.min(Number(questionCount) || 10, availableCount);

  // Per-category available count for the active difficulty filter
  const categoryCounts = useMemo(() => {
    const map = {};
    for (const item of categories) {
      map[item.id] = filterQuestions(allQuestions, {
        category: item.id,
        difficulty,
      }).length;
    }
    return map;
  }, [allQuestions, difficulty]);

  const todayKey = getTodayDateKey();
  const dailyCompletedToday = dailyStatus?.date === todayKey && dailyStatus?.completed;
  const dailyScoreLabel = dailyCompletedToday
    ? `${dailyStatus.score}/${dailyStatus.total}`
    : "";

  const hasActiveQuiz = running && questions.length > 0;

  const handleStart = () => {
    if (availableCount === 0) {
      showToast(
        "No questions match your selection. Choose another topic or difficulty.",
        "warning"
      );
      return;
    }

    const started = startQuiz({
      category,
      difficulty,
      questionCount,
      timerSeconds,
      order,
      practiceMode,
      mode: "standard",
    });

    if (started) {
      navigate("/quiz");
    }
  };

  const handleDailyChallenge = () => {
    if (startDailyChallenge()) {
      navigate("/quiz");
    }
  };

  const handleRandomQuiz = () => {
    if (startRandomQuiz()) {
      navigate("/quiz");
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-5 pb-12 sm:px-8">
      <Hero
        onDailyChallenge={handleDailyChallenge}
        onRandomQuiz={handleRandomQuiz}
        dailyCompletedToday={dailyCompletedToday}
        dailyScoreLabel={dailyScoreLabel}
        hasActiveQuiz={hasActiveQuiz}
        onResumeQuiz={() => navigate("/quiz")}
      />

      <StatsDashboard
        totalAvailableQuestions={allQuestions.length}
        totalCategories={Math.max(0, categories.length - 1)}
        analytics={analytics}
        bestScore={bestScore}
        history={history}
      />

      {/* Quiz Configuration Studio */}
      <section className="surface-card mt-12 rounded-[2rem] border p-6 sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.22em] text-violet-400">
              <SlidersHorizontal size={14} /> Set up your round
            </p>
            <h2 className="mt-2 text-2xl font-bold text-primary sm:text-3xl">
              Customize your challenge
            </h2>
            <p className="mt-1.5 text-sm text-secondary">
              Pick a topic, difficulty tier, question count, timer, and ordering mode.
            </p>
          </div>
          <div className="surface-inset rounded-xl border px-3.5 py-2 text-xs font-semibold text-secondary">
            Available: <span className="font-bold text-primary">{availableCount}</span> Qs
          </div>
        </div>

        {/* Category Selection */}
        <div className="mt-8">
          <label className="mb-3 block text-sm font-semibold text-primary">
            1. Choose Topic
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {categories.map((item) => (
              <CategoryCard
                key={item.id}
                item={item}
                questionCount={categoryCounts[item.id] ?? 0}
                active={category === item.id}
                onClick={() => setCategory(item.id)}
              />
            ))}
          </div>
        </div>

        {/* Difficulty & Order */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div>
            <label className="mb-3 block text-sm font-semibold text-primary">
              2. Difficulty Level
            </label>
            <div className="flex flex-wrap gap-2">
              {settings.difficulties.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty(level)}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                    difficulty === level
                      ? "border-fuchsia-400 bg-fuchsia-500/15 text-fuchsia-300"
                      : "surface-inset text-secondary hover:border-violet-400/40 hover:text-primary"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-3 block text-sm font-semibold text-primary">
              3. Question Order
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "random", label: "Random Order", icon: Shuffle },
                { id: "sequential", label: "Sequential Order", icon: Layers },
              ].map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setOrder(opt.id)}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                      order === opt.id
                        ? "border-violet-400 bg-violet-500/15 text-violet-300"
                        : "surface-inset text-secondary hover:border-violet-400/40 hover:text-primary"
                    }`}
                  >
                    <Icon size={15} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Question Count & Timer */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div>
            <label className="mb-3 block text-sm font-semibold text-primary">
              4. Number of Questions
            </label>
            <div className="flex flex-wrap gap-2">
              {settings.questionCountOptions.map((opt) => {
                const numericVal = opt === "All" ? availableCount : Number(opt);
                const disabled = availableCount === 0 || (opt !== "All" && numericVal > availableCount && availableCount < 5);
                return (
                  <button
                    key={String(opt)}
                    type="button"
                    disabled={disabled}
                    onClick={() => setQuestionCount(opt)}
                    className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      questionCount === opt
                        ? "border-violet-400 bg-violet-500/15 text-violet-300"
                        : "surface-inset text-secondary hover:border-violet-400/40 hover:text-primary"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-semibold text-primary">
                5. Timer Per Question
              </label>
              <button
                type="button"
                onClick={() => setPracticeMode((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  practiceMode
                    ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                    : "surface-inset text-secondary hover:text-primary"
                }`}
              >
                <InfinityIcon size={13} />
                {practiceMode ? "Practice Mode: ON (No Timer)" : "Enable Practice Mode"}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {settings.timerOptions.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  disabled={practiceMode}
                  onClick={() => setTimerSeconds(sec)}
                  className={`flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    !practiceMode && timerSeconds === sec
                      ? "border-violet-400 bg-violet-500/15 text-violet-300"
                      : "surface-inset text-secondary hover:border-violet-400/40 hover:text-primary"
                  }`}
                >
                  <Clock3 size={14} />
                  {sec}s
                </button>
              ))}
            </div>
          </div>
        </div>

        <QuizCard
          availableCount={availableCount}
          plannedCount={plannedCount}
          timerSeconds={timerSeconds}
          practiceMode={practiceMode}
          order={order}
          onStart={handleStart}
        />

        {availableCount === 0 && (
          <p className="mt-4 text-center text-sm font-medium text-rose-400">
            No questions match this topic and difficulty combination. Please adjust your filters.
          </p>
        )}
      </section>
    </main>
  );
}
