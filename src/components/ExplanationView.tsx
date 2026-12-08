import { useRef } from "react";
import { motion } from "motion/react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Globe,
  Lightbulb,
  MessageSquare,
} from "lucide-react";
import type { ExplanationData, ExplanationLevel } from "../types/concept";
import { ChatPanel } from "./ChatPanel";
import { ErrorBanner } from "./ErrorBanner";
import { FlowDiagram } from "./FlowDiagram";
import { LevelSelector } from "./LevelSelector";
import { QuizSection } from "./QuizSection";
import { ExplanationSkeleton } from "./Skeletons";

interface ExplanationViewProps {
  conceptQuery: string;
  level: ExplanationLevel;
  onLevelChange: (level: ExplanationLevel) => void;
  data: ExplanationData | null;
  loading: boolean;
  error: { message: string; code?: string } | null;
  onRetry: () => void;
  onBack: () => void;
  onSelectConcept: (concept: string) => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  isChatOpen: boolean;
  onToggleChat: () => void;
  onCloseChat: () => void;
}

export function ExplanationView({
  conceptQuery,
  level,
  onLevelChange,
  data,
  loading,
  error,
  onRetry,
  onBack,
  onSelectConcept,
  isBookmarked,
  onToggleBookmark,
  isChatOpen,
  onToggleChat,
  onCloseChat,
}: ExplanationViewProps) {
  const quizRef = useRef<HTMLDivElement | null>(null);

  const scrollToQuiz = () => {
    quizRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const paragraphs = data?.explanation
    ? data.explanation.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
    : [];

  return (
    <div
      className={
        isChatOpen && data && !loading && !error
          ? "lg:grid lg:grid-cols-[minmax(0,1fr)_370px] lg:items-start lg:gap-8"
          : "mx-auto max-w-4xl"
      }
    >
      <div className="min-w-0 space-y-8">
        {/* Top Action & Depth Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[40px] w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Explore</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <LevelSelector
              value={level}
              onChange={onLevelChange}
              disabled={loading}
              compact
              label="Change explanation depth"
            />
          </div>
        </div>

        {loading ? (
          <ExplanationSkeleton />
        ) : error ? (
          <ErrorBanner
            message={error.message}
            code={error.code}
            onRetry={onRetry}
            onBack={onBack}
            onSelectSuggestion={onSelectConcept}
          />
        ) : data ? (
          <motion.article
            key={`${data.title}-${level}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            {/* Title & Summary Header */}
            <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#0E1528]">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="capitalize text-violet-700 dark:text-cyan-300">
                    {level} level
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums">{data.howItWorks.length} steps</span>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums">{data.realWorldExamples.length} examples</span>
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleBookmark}
                    aria-pressed={isBookmarked}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                      isBookmarked
                        ? "border-violet-500 bg-violet-50 text-violet-800 dark:border-cyan-500/70 dark:bg-cyan-950/40 dark:text-cyan-200"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    }`}
                  >
                    {isBookmarked ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Bookmarked</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Bookmark</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={scrollToQuiz}
                    className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Take Quiz
                  </button>

                  <button
                    type="button"
                    onClick={onToggleChat}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isChatOpen ? "Hide Q&A" : "Ask Follow-up"}</span>
                  </button>
                </div>
              </div>

              <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 text-balance sm:text-4xl dark:text-white">
                {data.title}
              </h1>
              <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-200">
                {data.oneLineSummary}
              </p>
            </header>

            {/* Core Explanation */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#0E1528]">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Clear Explanation
              </h2>
              <div className="mt-4 max-w-[68ch] space-y-4 text-[15px] leading-[1.7] text-slate-700 sm:text-base dark:text-slate-300">
                {paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </section>

            {/* Analogy Card */}
            {data.analogy && (
              <section className="rounded-2xl border border-violet-200 bg-violet-50/70 p-6 shadow-sm sm:p-8 dark:border-violet-900/50 dark:bg-violet-950/20">
                <div className="flex items-center gap-2 text-xs font-semibold text-violet-700 dark:text-cyan-300">
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  <span>Intuitive Analogy</span>
                </div>
                <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-slate-800 dark:text-slate-100">
                  {data.analogy}
                </p>
              </section>
            )}

            {/* Step-by-Step Flow Diagram */}
            {data.howItWorks.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#0E1528]">
                <FlowDiagram steps={data.howItWorks} />
              </section>
            )}

            {/* Real-World Examples */}
            {data.realWorldExamples.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    Real-World Examples
                  </h2>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {data.realWorldExamples.map((example, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0E1528]"
                    >
                      <span className="font-mono text-xs font-semibold tabular-nums text-violet-700 dark:text-cyan-300">
                        Example {String(idx + 1).padStart(2, "0")}
                      </span>
                      <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {example}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Common Misconceptions */}
            {data.commonMisconceptions.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#0E1528]">
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    className="h-4 w-4 text-amber-600 dark:text-amber-400"
                    aria-hidden="true"
                  />
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    Common Misconceptions
                  </h2>
                </div>
                <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                  {data.commonMisconceptions.map((item, idx) => (
                    <li
                      key={idx}
                      className="py-3.5 first:pt-0 last:pb-0 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Clickable Related Concepts */}
            {data.relatedConcepts.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#0E1528]">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Explore Related Concepts
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Continue learning by jumping to a connected topic.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {data.relatedConcepts.map((related) => (
                    <button
                      key={related}
                      type="button"
                      onClick={() => onSelectConcept(related)}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 transition-all duration-150 hover:-translate-y-0.5 hover:border-violet-400 hover:bg-white hover:text-violet-700 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-cyan-400/70 dark:hover:bg-slate-900 dark:hover:text-cyan-300"
                    >
                      <span>{related}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Quiz Section */}
            <div ref={quizRef} className="scroll-mt-24">
              <QuizSection concept={data.title || conceptQuery} level={level} />
            </div>
          </motion.article>
        ) : null}
      </div>

      {/* Follow-up Chat Side Panel (Desktop) / Bottom Sheet (Mobile) */}
      {data && !loading && !error && (
        <ChatPanel
          concept={data.title || conceptQuery}
          level={level}
          isOpen={isChatOpen}
          onClose={onCloseChat}
        />
      )}
    </div>
  );
}
