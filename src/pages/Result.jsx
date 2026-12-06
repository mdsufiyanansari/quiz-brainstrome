import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  Bookmark,
  CheckCircle2,
  Clock3,
  Eye,
  Flag,
  HelpCircle,
  Home as HomeIcon,
  Percent,
  RotateCcw,
  Share2,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";
import { useQuiz } from "../hooks/useQuiz";
import { useToast } from "../hooks/useToast";
import { formatTime, getPerformanceMeta } from "../utils/quizUtils";
import ResultCard from "../components/ResultCard";

export default function Result() {
  const navigate = useNavigate();
  const reviewRef = useRef(null);
  const { showToast } = useToast();
  const {
    completedResult,
    bestScore,
    bookmarks,
    running,
    toggleBookmark,
    restartLastQuiz,
    resetQuiz,
  } = useQuiz();

  const [reviewFilter, setReviewFilter] = useState("all");

  useEffect(() => {
    if (!completedResult) {
      navigate(running ? "/quiz" : "/", { replace: true });
    }
  }, [completedResult, running, navigate]);

  const reviewItems = useMemo(() => {
    if (!completedResult) return [];
    const { questions, answers, markedIds } = completedResult;
    return questions
      .map((q, index) => {
        const answer = answers.find((item) => item.questionId === q.id);
        const status = answer
          ? answer.correct
            ? "correct"
            : "incorrect"
          : "skipped";
        const marked = markedIds?.includes(q.id);
        return { q, index, answer, status, marked };
      })
      .filter((item) => {
        if (reviewFilter === "all") return true;
        if (reviewFilter === "marked") return item.marked;
        return item.status === reviewFilter;
      });
  }, [completedResult, reviewFilter]);

  if (!completedResult) return null;

  const {
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    skippedQuestions,
    score,
    percentage,
    accuracy,
    timeTaken,
    category,
    difficulty,
    mode,
    practiceMode,
  } = completedResult;

  const perf = getPerformanceMeta(percentage);
  const topicLabel = category === "all" ? "All Topics" : category;

  function handleRestart() {
    if (restartLastQuiz()) {
      navigate("/quiz");
    }
  }

  function handleBackHome() {
    resetQuiz();
    navigate("/");
  }

  function scrollToReview() {
    reviewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleShare() {
    const text = `I scored ${score}/${totalQuestions} (${percentage}%) in Brainstorm Quiz — ${topicLabel} (${difficulty}) in ${formatTime(
      timeTaken
    )}!`;

    if (navigator.share) {
      try {
        await navigator.share({ title: "Brainstorm Quiz Result", text });
        return;
      } catch {
        // Fall back to clipboard if share sheet dismissed or unsupported
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      showToast("Result summary copied to clipboard!", "success");
    } catch {
      showToast("Unable to copy result automatically.", "warning");
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-5 pb-14 pt-8 sm:px-8">
      <div className="text-center">
        <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-3xl border border-amber-400/25 bg-amber-400/10 text-amber-400">
          <Trophy size={38} />
        </div>

        <div className="inline-flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-400">
            {perf.badge}
          </span>
          <span className="surface-card rounded-full border px-3 py-1 text-xs font-semibold text-secondary">
            {topicLabel} · {difficulty}
          </span>
          <span className="surface-card rounded-full border px-3 py-1 text-xs font-semibold text-muted">
            {practiceMode ? "Practice Mode" : mode === "daily" ? "Daily Challenge" : "Timed Quiz"}
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-black text-primary sm:text-5xl">
          {perf.title}
        </h1>
        <p className="mt-2.5 text-sm text-secondary sm:text-base">{perf.subtitle}</p>
      </div>

      {/* Metrics Grid */}
      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <ResultCard icon={Target} label="Total Score" value={`${score}/${totalQuestions}`} accent="violet" />
        <ResultCard icon={Percent} label="Percentage" value={`${percentage}%`} accent="emerald" />
        <ResultCard icon={Award} label="Attempted Accuracy" value={`${accuracy}%`} accent="violet" />
        <ResultCard icon={Clock3} label="Time Taken" value={formatTime(timeTaken)} />
        <ResultCard icon={CheckCircle2} label="Correct Answers" value={correctAnswers} accent="emerald" />
        <ResultCard icon={XCircle} label="Incorrect Answers" value={incorrectAnswers} accent="rose" />
        <ResultCard icon={HelpCircle} label="Skipped Questions" value={skippedQuestions} accent="amber" />
        <ResultCard icon={Trophy} label="Personal Best" value={bestScore} accent="amber" />
      </div>

      {/* Action Buttons */}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={handleRestart}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95"
        >
          <RotateCcw size={16} /> Restart Quiz
        </button>

        <button
          type="button"
          onClick={scrollToReview}
          className="surface-card flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold text-primary transition hover:border-violet-400/50"
        >
          <Eye size={16} className="text-violet-400" /> Review Answers
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="surface-card flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold text-primary transition hover:border-violet-400/50"
        >
          <Share2 size={16} className="text-fuchsia-400" /> Share Result
        </button>

        <button
          type="button"
          onClick={handleBackHome}
          className="surface-inset flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold text-secondary transition hover:text-primary"
        >
          <HomeIcon size={16} /> Back to Home
        </button>
      </div>

      {/* Answer Review Section */}
      <section
        ref={reviewRef}
        className="surface-card mt-12 rounded-[2rem] border p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-subtle pb-5">
          <div>
            <h2 className="text-xl font-bold text-primary">Answer Review</h2>
            <p className="mt-1 text-xs text-muted">
              Inspect every question, your answer, the correct solution, and detailed explanations.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all", label: `All (${totalQuestions})` },
              { id: "correct", label: `Correct (${correctAnswers})` },
              { id: "incorrect", label: `Incorrect (${incorrectAnswers})` },
              { id: "skipped", label: `Skipped (${skippedQuestions})` },
              { id: "marked", label: `Marked (${completedResult.markedIds?.length || 0})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReviewFilter(tab.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  reviewFilter === tab.id
                    ? "border-violet-400 bg-violet-500/15 text-violet-300"
                    : "surface-inset text-secondary hover:text-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {reviewItems.length === 0 ? (
            <p className="surface-inset rounded-2xl border p-8 text-center text-sm text-muted">
              No questions match the selected filter.
            </p>
          ) : (
            reviewItems.map(({ q, index, answer, status, marked }) => {
              const isBookmarked = bookmarks.includes(q.id);
              const badgeStyles =
                status === "correct"
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                  : status === "incorrect"
                  ? "border-rose-500/40 bg-rose-500/15 text-rose-400"
                  : "border-amber-500/40 bg-amber-500/15 text-amber-400";

              return (
                <article
                  key={q.id}
                  className="surface-inset rounded-2xl border p-5 transition"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${badgeStyles}`}
                      >
                        {status === "correct" && <CheckCircle2 size={13} />}
                        {status === "incorrect" && <XCircle size={13} />}
                        {status === "skipped" && <HelpCircle size={13} />}
                        {status}
                      </span>
                      <span className="text-xs font-semibold text-muted">
                        {q.category} · {q.difficulty}
                      </span>
                      {marked && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-400">
                          <Flag size={11} /> Marked
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleBookmark(q.id)}
                      className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                        isBookmarked
                          ? "border-violet-400/50 bg-violet-500/15 text-violet-300"
                          : "surface-card text-muted hover:text-primary"
                      }`}
                    >
                      <Bookmark size={12} className={isBookmarked ? "fill-current" : ""} />
                      {isBookmarked ? "Saved" : "Bookmark"}
                    </button>
                  </div>

                  <p className="mt-3 text-sm font-bold text-primary sm:text-base">
                    {index + 1}. {q.question}
                  </p>

                  <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                    <div className="surface-card rounded-xl border px-3 py-2">
                      <span className="text-muted">Your answer: </span>
                      <span
                        className={`font-semibold ${
                          status === "correct"
                            ? "text-emerald-400"
                            : status === "incorrect"
                            ? "text-rose-400"
                            : "text-amber-400"
                        }`}
                      >
                        {answer?.selected || "Skipped / Timed out"}
                      </span>
                    </div>
                    <div className="surface-card rounded-xl border px-3 py-2">
                      <span className="text-muted">Correct answer: </span>
                      <span className="font-semibold text-emerald-400">{q.answer}</span>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-5 text-secondary sm:text-sm">
                    <span className="font-semibold text-primary">Explanation: </span>
                    {q.explanation}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}
