export function CatalogSkeleton() {
  return (
    <div className="space-y-10" aria-busy="true" aria-label="Loading AI concept categories">
      {[0, 1, 2].map((groupIdx) => (
        <div key={groupIdx} className="space-y-4">
          <div className="h-6 w-48 animate-pulse rounded-md bg-slate-200 dark:bg-slate-800" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((cardIdx) => (
              <div
                key={cardIdx}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="mt-3 space-y-2">
                  <div className="h-3.5 w-full animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/70" />
                  <div className="h-3.5 w-5/6 animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/70" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ExplanationSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Generating concept explanation">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="h-4 w-36 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-4 h-9 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-4 h-5 w-full animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/70" />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900/60 space-y-3">
        <div className="h-5 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 w-full animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/70" />
        <div className="h-4 w-11/12 animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/70" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/70" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60 space-y-2.5"
          >
            <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3.5 w-full animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/70" />
            <div className="h-3.5 w-4/5 animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/70" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function QuizSkeleton() {
  return (
    <div
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900/60 space-y-5"
      aria-busy="true"
      aria-label="Generating quiz questions"
    >
      <div className="flex items-center justify-between">
        <div className="h-4 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="h-2 w-full animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
      <div className="h-6 w-4/5 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div className="space-y-3">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-12 w-full animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-800/60"
          />
        ))}
      </div>
    </div>
  );
}
