import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bookmark, Eye, EyeOff, Play, Search, Sparkles } from "lucide-react";
import categories from "../data/categories.json";
import settings from "../data/settings.json";
import { useQuiz } from "../hooks/useQuiz";
import { filterQuestions } from "../utils/quizUtils";

export default function Explore() {
  const navigate = useNavigate();
  const { allQuestions, bookmarks, toggleBookmark, startBookmarksQuiz } = useQuiz();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [difficulty, setDifficulty] = useState("All Levels");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [revealedIds, setRevealedIds] = useState([]);

  const filtered = useMemo(() => {
    const base = filterQuestions(allQuestions, { category, difficulty });
    const qLower = query.trim().toLowerCase();

    return base.filter((item) => {
      if (bookmarkedOnly && !bookmarks.includes(item.id)) return false;
      if (!qLower) return true;
      return (
        item.question.toLowerCase().includes(qLower) ||
        item.category.toLowerCase().includes(qLower) ||
        item.explanation.toLowerCase().includes(qLower) ||
        item.options.some((opt) => opt.toLowerCase().includes(qLower))
      );
    });
  }, [allQuestions, category, difficulty, bookmarkedOnly, bookmarks, query]);

  function toggleReveal(id) {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handlePracticeBookmarks() {
    if (startBookmarksQuiz()) {
      navigate("/quiz");
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-5 pb-14 pt-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.22em] text-violet-400">
            <Sparkles size={14} /> Question Bank Explorer
          </p>
          <h1 className="mt-2 text-3xl font-black text-primary sm:text-4xl">
            Search & Bookmarks
          </h1>
          <p className="mt-1.5 text-sm text-secondary">
            Browse all {allQuestions.length} questions by keyword, topic, or saved bookmarks.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePracticeBookmarks}
          disabled={bookmarks.length === 0}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Play size={16} /> Practice Bookmarks ({bookmarks.length})
        </button>
      </div>

      {/* Filters */}
      <div className="surface-card mt-8 rounded-3xl border p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto]">
          <div className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions, options, or explanations..."
              aria-label="Search questions"
              className="surface-inset w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm text-primary placeholder:text-muted focus:border-violet-400 focus:outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by topic"
            className="surface-inset rounded-xl border px-3.5 py-2.5 text-sm font-medium text-primary focus:border-violet-400 focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            aria-label="Filter by difficulty"
            className="surface-inset rounded-xl border px-3.5 py-2.5 text-sm font-medium text-primary focus:border-violet-400 focus:outline-none"
          >
            {settings.difficulties.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setBookmarkedOnly((prev) => !prev)}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              bookmarkedOnly
                ? "border-violet-400 bg-violet-500/15 text-violet-300"
                : "surface-inset text-secondary hover:text-primary"
            }`}
          >
            <Bookmark size={15} className={bookmarkedOnly ? "fill-current" : ""} />
            Bookmarked
          </button>
        </div>

        <p className="mt-3 text-xs text-muted">
          Showing <span className="font-bold text-primary">{filtered.length}</span> matching question
          {filtered.length === 1 ? "" : "s"}
        </p>
      </div>

      {/* Results List */}
      <div className="mt-6 space-y-3">
        {filtered.length === 0 ? (
          <div className="surface-card rounded-3xl border p-12 text-center">
            <Search size={30} className="mx-auto text-muted" />
            <h2 className="mt-3 text-lg font-bold text-primary">No matching questions found</h2>
            <p className="mt-1 text-sm text-secondary">
              {bookmarkedOnly && bookmarks.length === 0
                ? "You haven't bookmarked any questions yet. Bookmark questions while taking a quiz or exploring."
                : "Try clearing your search keyword or switching filters."}
            </p>
          </div>
        ) : (
          filtered.map((q) => {
            const isBookmarked = bookmarks.includes(q.id);
            const isRevealed = revealedIds.includes(q.id);
            return (
              <article
                key={q.id}
                className="surface-card rounded-2xl border p-5 transition hover:border-violet-400/35"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-xs font-semibold text-violet-400">
                      {q.category}
                    </span>
                    <span className="surface-inset rounded-full border px-2.5 py-0.5 text-xs font-medium text-secondary">
                      {q.difficulty}
                    </span>
                    <span className="text-xs text-muted">#{q.id}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleReveal(q.id)}
                      className="surface-inset flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold text-secondary transition hover:text-primary"
                    >
                      {isRevealed ? <EyeOff size={13} /> : <Eye size={13} />}
                      {isRevealed ? "Hide answer" : "Show answer"}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleBookmark(q.id)}
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        isBookmarked
                          ? "border-violet-400/50 bg-violet-500/15 text-violet-300"
                          : "surface-inset text-secondary hover:text-primary"
                      }`}
                    >
                      <Bookmark size={13} className={isBookmarked ? "fill-current" : ""} />
                      {isBookmarked ? "Saved" : "Bookmark"}
                    </button>
                  </div>
                </div>

                <h3 className="mt-3 text-base font-bold text-primary">{q.question}</h3>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, idx) => {
                    const isCorrect = isRevealed && opt === q.answer;
                    return (
                      <div
                        key={opt}
                        className={`rounded-xl border px-3.5 py-2 text-xs sm:text-sm ${
                          isCorrect
                            ? "border-emerald-500/50 bg-emerald-500/15 font-semibold text-emerald-400"
                            : "surface-inset text-secondary"
                        }`}
                      >
                        <span className="mr-2 font-bold text-muted">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        {opt}
                      </div>
                    );
                  })}
                </div>

                {isRevealed && (
                  <p className="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs leading-5 text-secondary sm:text-sm">
                    <span className="font-bold text-emerald-400">Explanation: </span>
                    {q.explanation}
                  </p>
                )}
              </article>
            );
          })
        )}
      </div>
    </main>
  );
}
