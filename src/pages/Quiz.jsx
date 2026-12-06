import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Flag,
  Keyboard,
  SkipForward,
  XCircle,
} from "lucide-react";
import { useQuiz } from "../hooks/useQuiz";
import Question from "../components/Question";
import ProgressBar from "../components/ProgressBar";
import Timer from "../components/Timer";
import ConfirmModal from "../components/ConfirmModal";

export default function Quiz() {
  const navigate = useNavigate();
  const {
    questions,
    currentIndex,
    currentQuestion,
    answers,
    skippedIds,
    markedIds,
    bookmarks,
    seconds,
    questionTimeLeft,
    config,
    running,
    completedResult,
    submitAnswer,
    skipQuestion,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    toggleMarkForReview,
    toggleBookmark,
    finishEarly,
    resetQuiz,
  } = useQuiz();

  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const [confirmFinishOpen, setConfirmFinishOpen] = useState(false);

  useEffect(() => {
    if (!questions.length && !completedResult) {
      navigate("/", { replace: true });
    } else if (!running && completedResult) {
      navigate("/result", { replace: true });
    }
  }, [questions.length, running, completedResult, navigate]);

  const answered = currentQuestion
    ? answers.find((item) => item.questionId === currentQuestion.id)
    : null;
  const selected = answered?.selected ?? "";
  const isLast = currentIndex === questions.length - 1;
  const isSkipped = currentQuestion ? skippedIds.includes(currentQuestion.id) && !answered : false;
  const isMarked = currentQuestion ? markedIds.includes(currentQuestion.id) : false;
  const isBookmarked = currentQuestion ? bookmarks.includes(currentQuestion.id) : false;
  const remainingUnanswered = Math.max(0, questions.length - answers.length);

  const handleNextOrFinish = useCallback(() => {
    if (!currentQuestion) return;
    if (isLast) {
      if (remainingUnanswered > 0 && !answered) {
        setConfirmFinishOpen(true);
        return;
      }
      const res = nextQuestion();
      if (res?.finished) navigate("/result");
      return;
    }
    nextQuestion();
  }, [currentQuestion, isLast, remainingUnanswered, answered, nextQuestion, navigate]);

  const handleSkip = useCallback(() => {
    if (!currentQuestion || answered) return;
    const res = skipQuestion();
    if (res?.finished) navigate("/result");
  }, [currentQuestion, answered, skipQuestion, navigate]);

  // Keyboard navigation shortcuts
  useEffect(() => {
    if (!running || !currentQuestion || confirmExitOpen || confirmFinishOpen) {
      return undefined;
    }

    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const key = e.key.toLowerCase();

      if (!answered) {
        const idxMap = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
        if (key in idxMap && currentQuestion.options[idxMap[key]] !== undefined) {
          e.preventDefault();
          submitAnswer(currentQuestion.options[idxMap[key]]);
          return;
        }
      }

      if (e.key === "ArrowRight" || (e.key === "Enter" && answered)) {
        e.preventDefault();
        handleNextOrFinish();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevQuestion();
      } else if (key === "s" && !answered) {
        e.preventDefault();
        handleSkip();
      } else if (key === "r") {
        e.preventDefault();
        toggleMarkForReview(currentQuestion.id);
      } else if (key === "b") {
        e.preventDefault();
        toggleBookmark(currentQuestion.id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    running,
    currentQuestion,
    answered,
    confirmExitOpen,
    confirmFinishOpen,
    submitAnswer,
    handleNextOrFinish,
    prevQuestion,
    handleSkip,
    toggleMarkForReview,
    toggleBookmark,
  ]);

  if (!currentQuestion || !running) return null;

  return (
    <main className="mx-auto max-w-4xl px-5 pb-12 pt-6 sm:px-8">
      {/* Top Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmExitOpen(true)}
            className="surface-card rounded-xl border px-3.5 py-2 text-xs font-semibold text-secondary transition hover:border-rose-400/50 hover:text-primary sm:text-sm"
          >
            ← Exit quiz
          </button>
          <button
            type="button"
            onClick={() => setConfirmFinishOpen(true)}
            className="surface-card rounded-xl border px-3.5 py-2 text-xs font-semibold text-violet-400 transition hover:border-violet-400/60 sm:text-sm"
          >
            Finish quiz
          </button>
        </div>

        <Timer
          secondsLeft={questionTimeLeft}
          totalElapsed={seconds}
          practiceMode={config.practiceMode}
          paused={Boolean(answered)}
        />
      </div>

      <ProgressBar
        current={currentIndex + 1}
        answeredCount={answers.length}
        total={questions.length}
      />

      {/* Question Navigator Pills */}
      <div className="mb-6 flex flex-wrap gap-1.5">
        {questions.map((q, idx) => {
          const ans = answers.find((a) => a.questionId === q.id);
          const skipped = !ans && skippedIds.includes(q.id);
          const marked = markedIds.includes(q.id);
          const isCurrent = idx === currentIndex;

          let pillStyle = "surface-card border text-muted hover:text-primary";
          if (ans?.correct) {
            pillStyle = "border-emerald-500/50 bg-emerald-500/15 text-emerald-400";
          } else if (ans && !ans.correct) {
            pillStyle = "border-rose-500/50 bg-rose-500/15 text-rose-400";
          } else if (skipped) {
            pillStyle = "border-amber-500/50 bg-amber-500/15 text-amber-400";
          }

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => goToQuestion(idx)}
              title={`Question ${idx + 1}${marked ? " (Marked for review)" : ""}`}
              className={`relative grid h-8 w-8 place-items-center rounded-lg border text-xs font-bold transition ${pillStyle} ${
                isCurrent ? "ring-2 ring-violet-400 ring-offset-2 ring-offset-transparent" : ""
              }`}
            >
              {idx + 1}
              {marked && (
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* Main Question Card */}
      <div className="surface-card animate-fade-up rounded-[2rem] border p-6 sm:p-9">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-400">
              {currentQuestion.category}
            </span>
            <span className="surface-inset rounded-full border px-3 py-1 text-xs font-medium text-secondary">
              {currentQuestion.difficulty}
            </span>
            {config.mode === "daily" && (
              <span className="rounded-full bg-fuchsia-500/15 px-3 py-1 text-xs font-semibold text-fuchsia-400">
                Daily Challenge
              </span>
            )}
            {isSkipped && (
              <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-400">
                Skipped
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleMarkForReview(currentQuestion.id)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                isMarked
                  ? "border-amber-400/60 bg-amber-500/15 text-amber-300"
                  : "surface-inset text-secondary hover:text-primary"
              }`}
            >
              <Flag size={13} />
              {isMarked ? "Marked" : "Review later"}
            </button>

            <button
              type="button"
              onClick={() => toggleBookmark(currentQuestion.id)}
              aria-label={isBookmarked ? "Remove bookmark" : "Bookmark question"}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                isBookmarked
                  ? "border-violet-400/60 bg-violet-500/15 text-violet-300"
                  : "surface-inset text-secondary hover:text-primary"
              }`}
            >
              <Bookmark size={13} className={isBookmarked ? "fill-current" : ""} />
              {isBookmarked ? "Saved" : "Bookmark"}
            </button>
          </div>
        </div>

        <h1 className="text-xl font-bold leading-snug text-primary sm:text-2xl">
          {currentQuestion.question}
        </h1>

        <Question
          question={currentQuestion}
          selected={selected}
          onSelect={(option) => submitAnswer(option)}
        />

        {answered && (
          <div
            className={`mt-6 animate-fade-up rounded-2xl border p-4 ${
              answered.correct
                ? "border-emerald-500/35 bg-emerald-500/10"
                : "border-rose-500/35 bg-rose-500/10"
            }`}
          >
            <p
              className={`flex items-center gap-2 text-sm font-bold ${
                answered.correct ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {answered.correct ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
              {answered.correct
                ? "Great job! That's correct."
                : `Incorrect — Correct answer: ${currentQuestion.answer}`}
            </p>
            <p className="mt-2 text-sm leading-6 text-secondary">
              {currentQuestion.explanation}
            </p>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-subtle pt-6">
          <button
            type="button"
            onClick={prevQuestion}
            disabled={currentIndex === 0}
            className="surface-inset flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold text-secondary transition hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft size={16} /> Previous
          </button>

          <div className="flex items-center gap-2.5">
            {!answered && (
              <button
                type="button"
                onClick={handleSkip}
                className="surface-inset flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-semibold text-amber-400 transition hover:border-amber-400/50"
              >
                <SkipForward size={15} /> Skip
              </button>
            )}

            <button
              type="button"
              onClick={handleNextOrFinish}
              disabled={!answered && !isLast}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-500/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isLast ? "See Results" : "Next Question"} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Keyboard Shortcuts Hint */}
      <p className="mt-4 hidden items-center justify-center gap-2 text-xs text-muted sm:flex">
        <Keyboard size={14} />
        Shortcuts: 1–4 / A–D select · ← / → navigate · S skip · R mark for review · B bookmark
      </p>

      {/* Exit Confirmation Modal */}
      <ConfirmModal
        open={confirmExitOpen}
        title="Exit current quiz?"
        description="Your in-progress answers for this round will be discarded if you exit to the home screen."
        confirmLabel="Exit Quiz"
        cancelLabel="Continue Quiz"
        tone="danger"
        onCancel={() => setConfirmExitOpen(false)}
        onConfirm={() => {
          setConfirmExitOpen(false);
          resetQuiz();
          navigate("/");
        }}
      />

      {/* Finish Early Confirmation Modal */}
      <ConfirmModal
        open={confirmFinishOpen}
        title="Finish quiz now?"
        description={
          remainingUnanswered > 0
            ? `You still have ${remainingUnanswered} unanswered question${
                remainingUnanswered === 1 ? "" : "s"
              }. Unanswered questions will be counted as skipped.`
            : "Ready to submit your quiz and view your detailed results?"
        }
        confirmLabel="Finish & View Results"
        cancelLabel="Keep Answering"
        tone="primary"
        onCancel={() => setConfirmFinishOpen(false)}
        onConfirm={() => {
          setConfirmFinishOpen(false);
          finishEarly();
          navigate("/result");
        }}
      />
    </main>
  );
}
