import type { ExplanationLevel } from "../types/concept";

interface LevelOption {
  value: ExplanationLevel;
  label: string;
  hint: string;
}

const LEVELS: LevelOption[] = [
  { value: "beginner", label: "Beginner", hint: "Everyday intuition" },
  { value: "intermediate", label: "Intermediate", hint: "Core mechanics" },
  { value: "expert", label: "Expert", hint: "Technical depth" },
];

interface LevelSelectorProps {
  value: ExplanationLevel;
  onChange: (level: ExplanationLevel) => void;
  disabled?: boolean;
  compact?: boolean;
  label?: string;
}

export function LevelSelector({
  value,
  onChange,
  disabled = false,
  compact = false,
  label = "Explanation depth",
}: LevelSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900/90 ${
        compact ? "" : "shadow-sm"
      }`}
    >
      {LEVELS.map((item) => {
        const active = value === item.value;
        return (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(item.value)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 disabled:opacity-50 ${
              active
                ? "bg-violet-600 text-white shadow-sm dark:bg-violet-600 dark:text-white"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <span>{item.label}</span>
            {!compact && (
              <span
                className={`hidden md:inline text-xs ${
                  active ? "text-violet-100" : "text-slate-400 dark:text-slate-500"
                }`}
              >
                · {item.hint}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
