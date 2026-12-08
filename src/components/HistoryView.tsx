import { ArrowRight, Bookmark, Compass, History, Trash2 } from "lucide-react";
import type { ExplanationLevel, SavedConceptEntry } from "../types/concept";

interface HistoryViewProps {
  history: SavedConceptEntry[];
  bookmarks: SavedConceptEntry[];
  initialTab?: "all" | "bookmarks";
  onOpenConcept: (concept: string, level: ExplanationLevel) => void;
  onRemoveBookmark: (concept: string, level: ExplanationLevel) => void;
  onClearHistory: () => void;
  onGoExplore: () => void;
}

function formatRelativeTime(timestamp: number): string {
  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return "Just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function HistoryView({
  history,
  bookmarks,
  initialTab = "all",
  onOpenConcept,
  onRemoveBookmark,
  onClearHistory,
  onGoExplore,
}: HistoryViewProps) {
  const showBookmarksFirst = initialTab === "bookmarks";

  const bookmarksSection = (
    <section id="bookmarks" className="space-y-4 scroll-mt-24">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Bookmark className="h-4 w-4 text-violet-700 dark:text-cyan-400" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Bookmarked Concepts
          </h2>
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {bookmarks.length} saved
        </span>
      </div>

      {bookmarks.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#0E1528]">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
            No bookmarks yet
          </p>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Open any AI concept and click Bookmark to save it here for quick review.
          </p>
          <button
            type="button"
            onClick={onGoExplore}
            className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Explore Concepts</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {bookmarks.map((item) => (
            <div
              key={`bm-${item.concept}-${item.level}`}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0E1528]"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="capitalize text-violet-700 dark:text-cyan-300">
                    {item.level}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>Saved {formatRelativeTime(item.viewedAt)}</span>
                </p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                {item.oneLineSummary && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.oneLineSummary}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
                <button
                  type="button"
                  onClick={() => onOpenConcept(item.concept, item.level)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-violet-700 transition-colors hover:text-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded dark:text-cyan-300 dark:hover:text-cyan-200"
                >
                  <span>Open Explanation</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveBookmark(item.concept, item.level)}
                  aria-label={`Remove ${item.title} from bookmarks`}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  const recentSection = (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-violet-700 dark:text-cyan-400" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Recently Viewed
          </h2>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#0E1528]">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
            No viewing history yet
          </p>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Concepts you explore are automatically saved on this device so you can jump back in anytime.
          </p>
          <button
            type="button"
            onClick={onGoExplore}
            className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Start Exploring</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0E1528]">
          {history.map((item) => (
            <button
              key={`hist-${item.concept}-${item.level}`}
              type="button"
              onClick={() => onOpenConcept(item.concept, item.level)}
              className="group flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500 dark:hover:bg-slate-900/70"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="capitalize text-violet-700 dark:text-cyan-300">
                    {item.level}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>Viewed {formatRelativeTime(item.viewedAt)}</span>
                </p>
                <h3 className="font-display text-base font-semibold text-slate-900 group-hover:text-violet-700 dark:text-white dark:group-hover:text-cyan-300">
                  {item.title}
                </h3>
                {item.oneLineSummary && (
                  <p className="truncate text-sm text-slate-600 dark:text-slate-400">
                    {item.oneLineSummary}
                  </p>
                )}
              </div>

              <ArrowRight
                className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-violet-700 dark:group-hover:text-cyan-300"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className="mx-auto max-w-4xl space-y-12">
      <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Your Learning History
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Revisit recently explored AI concepts or jump back into your bookmarked topics. Saved locally in your browser.
        </p>
      </header>

      {showBookmarksFirst ? (
        <>
          {bookmarksSection}
          {recentSection}
        </>
      ) : (
        <>
          {recentSection}
          {bookmarksSection}
        </>
      )}
    </div>
  );
}
