import { CheckCircle2, XCircle } from "lucide-react";

export default function Question({ question, selected, onSelect }) {
  const answered = selected !== "";

  return (
    <div className="mt-7 grid gap-3">
      {question.options.map((option, index) => {
        const correct = option === question.answer;
        const chosen = option === selected;
        const letter = String.fromCharCode(65 + index);

        let style = "surface-inset text-primary hover:border-violet-400/60";
        if (answered && correct) {
          style = "border-emerald-500/60 bg-emerald-500/15 text-emerald-300";
        } else if (answered && chosen) {
          style = "border-rose-500/60 bg-rose-500/15 text-rose-300";
        } else if (answered) {
          style = "surface-inset text-muted opacity-70";
        }

        return (
          <button
            key={option}
            type="button"
            disabled={answered}
            onClick={() => onSelect(option)}
            className={`group flex items-center gap-4 rounded-2xl border p-4 text-left transition duration-150 ${style} ${
              answered ? "cursor-default" : "cursor-pointer"
            }`}
          >
            <span
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-bold transition ${
                answered && correct
                  ? "bg-emerald-500/25 text-emerald-300"
                  : answered && chosen
                  ? "bg-rose-500/25 text-rose-300"
                  : "surface-card border text-secondary group-hover:text-primary"
              }`}
            >
              {letter}
            </span>

            <span className="flex-1 text-sm font-medium sm:text-base">{option}</span>

            {!answered && (
              <span className="hidden rounded-md border border-subtle px-1.5 py-0.5 text-[11px] font-semibold text-muted sm:inline-block">
                {index + 1}
              </span>
            )}
            {answered && correct && <CheckCircle2 size={19} className="shrink-0 text-emerald-400" />}
            {answered && chosen && !correct && (
              <XCircle size={19} className="shrink-0 text-rose-400" />
            )}
          </button>
        );
      })}
    </div>
  );
}
