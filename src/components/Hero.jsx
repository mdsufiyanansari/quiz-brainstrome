import { Brain, CalendarCheck2, Play, Shuffle, Sparkles } from "lucide-react";

export default function Hero({
  onDailyChallenge,
  onRandomQuiz,
  dailyCompletedToday,
  dailyScoreLabel,
  hasActiveQuiz,
  onResumeQuiz,
}) {
  return (
    <section className="grid items-center gap-10 pt-8 lg:grid-cols-[1.15fr_.85fr]">
      <div>
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3.5 py-1.5 text-xs font-semibold text-violet-400">
          <Sparkles size={13} /> LEVEL UP YOUR KNOWLEDGE
        </div>

        <h1 className="max-w-2xl text-4xl font-black leading-[1.08] tracking-tight text-primary sm:text-6xl">
          Give your brain a{" "}
          <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
            daily workout.
          </span>
        </h1>

        <p className="mt-5 max-w-xl text-base leading-7 text-secondary">
          Master 11 subjects with 275 curated questions across Easy, Medium, and Hard tiers.
          Track accuracy, review explanations, and challenge your personal best.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          {hasActiveQuiz && (
            <button
              type="button"
              onClick={onResumeQuiz}
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
            >
              <Play size={16} /> Resume Active Quiz
            </button>
          )}

          <button
            type="button"
            onClick={onDailyChallenge}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition hover:opacity-95"
          >
            <CalendarCheck2 size={16} />
            {dailyCompletedToday ? `Daily Challenge (${dailyScoreLabel})` : "Daily Quiz Challenge"}
          </button>

          <button
            type="button"
            onClick={onRandomQuiz}
            className="surface-card flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold text-primary transition hover:border-violet-400/50"
          >
            <Shuffle size={16} className="text-violet-400" /> Random 10-Question Mode
          </button>
        </div>
      </div>

      <div className="mx-auto grid h-64 w-64 place-items-center rounded-full border border-violet-400/20 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 shadow-[0_0_90px_rgba(139,92,246,.14)] sm:h-76 sm:w-76">
        <Brain size={118} strokeWidth={1.15} className="text-violet-400" />
      </div>
    </section>
  );
}
