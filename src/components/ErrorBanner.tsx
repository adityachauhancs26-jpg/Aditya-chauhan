import { AlertCircle, Compass, RotateCcw } from "lucide-react";

interface ErrorBannerProps {
  message: string;
  code?: string;
  onRetry?: () => void;
  onSelectSuggestion?: (concept: string) => void;
  onBack?: () => void;
}

const SUGGESTED_TOPICS = ["Neural Networks", "Transformers", "Gradient Descent", "AI Hallucinations"];

export function ErrorBanner({
  message,
  code,
  onRetry,
  onSelectSuggestion,
  onBack,
}: ErrorBannerProps) {
  const isOffTopic = code === "OFF_TOPIC";

  return (
    <div
      role="alert"
      className={`rounded-2xl border p-6 shadow-sm ${
        isOffTopic
          ? "border-cyan-200 bg-cyan-50/70 text-slate-900 dark:border-cyan-900/60 dark:bg-cyan-950/25 dark:text-slate-100"
          : "border-rose-200 bg-rose-50/80 text-slate-900 dark:border-rose-900/60 dark:bg-rose-950/25 dark:text-slate-100"
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          {isOffTopic ? (
            <Compass
              className="mt-0.5 h-5 w-5 shrink-0 text-cyan-700 dark:text-cyan-400"
              aria-hidden="true"
            />
          ) : (
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-rose-700 dark:text-rose-400"
              aria-hidden="true"
            />
          )}
          <div className="space-y-1.5">
            <h3 className="font-display text-base font-semibold">
              {isOffTopic ? "Outside AI Scope" : "Unable to Complete Request"}
            </h3>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{message}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onRetry && !isOffTopic && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:bg-violet-600 dark:hover:bg-violet-500"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          )}
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Back to Explore
            </button>
          )}
        </div>
      </div>

      {isOffTopic && onSelectSuggestion && (
        <div className="mt-5 border-t border-cyan-200/70 pt-4 dark:border-cyan-900/50">
          <p className="mb-2.5 text-xs font-medium text-slate-600 dark:text-slate-400">
            Try one of these AI concepts instead:
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => onSelectSuggestion(topic)}
                className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-cyan-400 hover:text-cyan-700 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-cyan-500 dark:hover:text-cyan-300"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
