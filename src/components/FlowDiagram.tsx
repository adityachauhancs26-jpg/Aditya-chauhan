import { useState } from "react";
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { HowItWorksStep } from "../types/concept";

interface FlowDiagramProps {
  steps: HowItWorksStep[];
}

export function FlowDiagram({ steps }: FlowDiagramProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (steps.length === 0) {
    return null;
  }

  const safeIndex = Math.min(activeIndex, steps.length - 1);
  const currentStep = steps[safeIndex];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            How It Works
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Select any stage in the flow to inspect each step.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
            disabled={safeIndex === 0}
            aria-label="Previous step"
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Prev</span>
          </button>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {safeIndex + 1} / {steps.length}
          </span>
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => Math.min(steps.length - 1, prev + 1))}
            disabled={safeIndex === steps.length - 1}
            aria-label="Next step"
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Connected Node Diagram */}
      <div className="flex flex-col gap-2 md:flex-row md:items-stretch md:gap-1.5">
        {steps.map((item, idx) => {
          const isActive = idx === safeIndex;
          const isCompleted = idx < safeIndex;
          return (
            <div key={`${item.step}-${idx}`} className="flex flex-1 flex-col md:flex-row md:items-center">
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-current={isActive ? "step" : undefined}
                className={`flex w-full flex-1 flex-col justify-between rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                  isActive
                    ? "border-violet-500 bg-violet-50/80 shadow-sm dark:border-cyan-400 dark:bg-cyan-950/30"
                    : isCompleted
                      ? "border-slate-300 bg-slate-50/80 hover:border-violet-300 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:border-cyan-700"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0E1528] dark:hover:border-slate-700"
                }`}
              >
                <span
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    isActive
                      ? "text-violet-700 dark:text-cyan-300"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  Step {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="mt-1.5 font-display text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
                  {item.step}
                </span>
              </button>

              {idx < steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className="flex items-center justify-center py-0.5 text-slate-300 md:px-1 md:py-0 dark:text-slate-700"
                >
                  <ArrowRight className="hidden h-4 w-4 md:block" />
                  <ArrowDown className="h-4 w-4 md:hidden" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Active Stage Detail */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex items-baseline gap-2.5">
          <span className="font-mono text-xs font-semibold tabular-nums text-violet-700 dark:text-cyan-300">
            Stage {safeIndex + 1}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {currentStep.step}
          </h3>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {currentStep.description}
        </p>
      </div>
    </div>
  );
}
