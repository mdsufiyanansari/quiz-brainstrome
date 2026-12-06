import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock3,
  Flame,
  Layers,
  Target,
  Trophy,
} from "lucide-react";
import { Link } from "react-router-dom";
import { formatTime } from "../utils/quizUtils";

export default function StatsDashboard({
  totalAvailableQuestions,
  totalCategories,
  analytics,
  bestScore,
  history,
}) {
  const recentHistory = history.slice(0, 5);

  const kpis = [
    {
      label: "Question Bank",
      value: totalAvailableQuestions,
      sub: "Curated questions",
      icon: BookOpen,
      color: "text-violet-400",
    },
    {
      label: "Categories",
      value: totalCategories,
      sub: "Topics to master",
      icon: Layers,
      color: "text-fuchsia-400",
    },
    {
      label: "Quizzes Taken",
      value: analytics.totalQuizzes,
      sub: "Completed rounds",
      icon: Flame,
      color: "text-amber-400",
    },
    {
      label: "Correct Answers",
      value: analytics.totalCorrect,
      sub: `Out of ${analytics.totalQuestions} Qs`,
      icon: CheckCircle2,
      color: "text-emerald-400",
    },
    {
      label: "Overall Accuracy",
      value: `${analytics.overallAccuracy}%`,
      sub: "Lifetime precision",
      icon: Target,
      color: "text-sky-400",
    },
    {
      label: "Personal Best",
      value: bestScore,
      sub: "Highest round score",
      icon: Trophy,
      color: "text-amber-300",
    },
  ];

  return (
    <section className="mt-12 space-y-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="surface-card rounded-2xl border p-4 transition hover:border-violet-400/35"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-muted">{kpi.label}</p>
                <Icon size={15} className={kpi.color} />
              </div>
              <p className="mt-2 text-2xl font-black text-primary sm:text-3xl">
                {kpi.value}
              </p>
              <p className="mt-1 text-[11px] text-muted">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Performance Analytics & Recent History */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Category & Difficulty Breakdown */}
        <div className="surface-card rounded-[1.75rem] border p-6">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-primary">
              <BarChart3 size={18} className="text-violet-400" />
              Performance Breakdown
            </h3>
            <Link
              to="/history"
              className="text-xs font-semibold text-violet-400 hover:underline"
            >
              View leaderboard →
            </Link>
          </div>

          {/* Difficulty-wise performance */}
          <div className="mt-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
              By Difficulty
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {analytics.difficultyStats.map((d) => (
                <div key={d.difficulty} className="surface-inset rounded-xl border p-3">
                  <p className="text-xs font-semibold text-secondary">{d.difficulty}</p>
                  <p className="mt-1 text-xl font-bold text-primary">{d.accuracy}%</p>
                  <p className="text-[11px] text-muted">
                    {d.correct}/{d.total} correct
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Category-wise performance */}
          <div className="mt-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
              By Category
            </p>
            {analytics.categoryStats.length === 0 ? (
              <p className="surface-inset rounded-xl border p-4 text-center text-xs text-muted">
                Complete a quiz to unlock category-wise analytics.
              </p>
            ) : (
              <div className="space-y-3">
                {analytics.categoryStats.slice(0, 6).map((cat) => (
                  <div key={cat.category}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-semibold text-primary">{cat.category}</span>
                      <span className="text-secondary">
                        {cat.correct}/{cat.total} ({cat.accuracy}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full surface-inset border">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-all"
                        style={{ width: `${cat.accuracy}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Quiz History */}
        <div className="surface-card rounded-[1.75rem] border p-6">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-primary">
              <Award size={18} className="text-fuchsia-400" />
              Recent Quiz History
            </h3>
            <Link
              to="/history"
              className="text-xs font-semibold text-violet-400 hover:underline"
            >
              All history →
            </Link>
          </div>

          {recentHistory.length === 0 ? (
            <div className="surface-inset mt-5 flex h-56 flex-col items-center justify-center rounded-2xl border p-6 text-center">
              <Clock3 size={28} className="text-muted" />
              <p className="mt-3 text-sm font-semibold text-primary">
                No quizzes attempted yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted">
                Configure a round below or launch the Daily Challenge to start tracking your progress.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {recentHistory.map((item) => (
                <div
                  key={item.id}
                  className="surface-inset flex items-center justify-between gap-3 rounded-xl border px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-primary">
                      {item.category === "all" ? "All Topics" : item.category}
                      <span className="ml-2 rounded-md bg-violet-500/15 px-1.5 py-0.5 text-[11px] font-medium text-violet-400">
                        {item.difficulty}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {new Date(item.completedAt).toLocaleDateString()} ·{" "}
                      {formatTime(item.timeTaken)}
                      {item.practiceMode ? " · Practice" : ""}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-primary">
                      {item.correctAnswers}/{item.totalQuestions}
                    </p>
                    <p
                      className={`text-xs font-semibold ${
                        item.percentage >= 75
                          ? "text-emerald-400"
                          : item.percentage >= 50
                          ? "text-amber-400"
                          : "text-rose-400"
                      }`}
                    >
                      {item.percentage}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
