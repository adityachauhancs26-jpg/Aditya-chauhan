import { useCallback, useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, HelpCircle, RotateCcw, Sparkles, XCircle } from "lucide-react";
import { ApiClientError, fetchQuiz } from "../lib/api";
import type { ExplanationLevel, QuizQuestion } from "../types/concept";
import { ErrorBanner } from "./ErrorBanner";
import { QuizSkeleton } from "./Skeletons";

interface QuizSectionProps {
  concept: string;
  level: ExplanationLevel;
}

const OPTION_LABELS = ["A", "B", "C", "D"];

export function QuizSection({ concept, level }: QuizSectionProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const [hasStarted, setHasStarted] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);

  const resetAttempt = useCallback(() => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setShowResults(false);
  }, []);

  const loadQuizQuestions = useCallback(async () => {
    setHasStarted(true);
    setLoading(true);
    setError(null);
    resetAttempt();

    try {
      const data = await fetchQuiz(concept, level);
      setQuestions(data.questions);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError({ message: err.message, code: err.code });
      } else {
        setError({ message: "Unable to load quiz questions right now." });
      }
    } finally {
      setLoading(false);
    }
  }, [concept, level, resetAttempt]);

  // Reset quiz when concept or level changes
  useEffect(() => {
    setQuestions([]);
    setHasStarted(false);
    setError(null);
    resetAttempt();
  }, [concept, level, resetAttempt]);

  if (!hasStarted) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#0E1528]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-violet-700 dark:text-cyan-300">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>Knowledge Check</span>
            </div>
            <h2 className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-white">
              Test Your Understanding
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Answer 5 quick multiple-choice questions on {concept} ({level} level) with instant explanations.
            </p>
          </div>
          <button
            type="button"
            onClick={loadQuizQuestions}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Start 5-Question Quiz</span>
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return <QuizSkeleton />;
  }

  if (error) {
    return (
      <ErrorBanner
        message={error.message}
        code={error.code}
        onRetry={loadQuizQuestions}
      />
    );
  }

  if (questions.length === 0) {
    return null;
  }

  if (showResults) {
    const score = questions.reduce(
      (total, q, idx) => total + (answers[idx] === q.correctIndex ? 1 : 0),
      0,
    );
    const percentage = Math.round((score / questions.length) * 100);

    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#0E1528]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-violet-700 dark:text-cyan-300">
              Quiz Complete · {concept}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
              You scored {score} out of {questions.length} ({percentage}%)
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {score === questions.length
                ? "Perfect score! You have a strong grasp of this concept."
                : score >= 3
                  ? "Solid work! Review any missed explanations below to lock in the details."
                  : "Good effort! Try revisiting the step-by-step diagram above and retaking the quiz."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={resetAttempt}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Retry Quiz</span>
            </button>
            <button
              type="button"
              onClick={loadQuizQuestions}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span>New Questions</span>
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-3 border-t border-slate-200 pt-6 dark:border-slate-800">
          {questions.map((q, idx) => {
            const chosen = answers[idx];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    <span className="mr-2 font-mono text-xs tabular-nums text-slate-500">
                      Q{idx + 1}.
                    </span>
                    {q.question}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                      isCorrect
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-rose-700 dark:text-rose-400"
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Missed</span>
                      </>
                    )}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  <strong className="text-slate-800 dark:text-slate-200">
                    Answer: {q.options[q.correctIndex]}
                  </strong>
                  {" — "}
                  {q.reason}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const question = questions[currentIndex];
  const hasAnsweredCurrent = selectedOption !== null;
  const isCurrentCorrect = selectedOption === question.correctIndex;
  const progressFraction = ((currentIndex + (hasAnsweredCurrent ? 1 : 0)) / questions.length) * 100;

  const handleSelectOption = (optionIdx: number) => {
    if (hasAnsweredCurrent) {
      return;
    }
    setSelectedOption(optionIdx);
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = optionIdx;
      return next;
    });
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      setShowResults(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#0E1528]">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
        <span className="font-mono tabular-nums">
          Question {currentIndex + 1} of {questions.length}
        </span>
        <span className="capitalize">Level: {level}</span>
      </div>

      {/* Progress bar */}
      <div
        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
        role="progressbar"
        aria-valuenow={Math.round(progressFraction)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 transition-all duration-200"
          style={{ width: `${progressFraction}%` }}
        />
      </div>

      <h3 className="mt-6 font-display text-lg font-semibold leading-snug text-slate-900 sm:text-xl dark:text-white">
        {question.question}
      </h3>

      <div className="mt-5 space-y-3" role="radiogroup" aria-label="Answer choices">
        {question.options.map((option, idx) => {
          const isSelected = selectedOption === idx;
          const isCorrectChoice = idx === question.correctIndex;

          let choiceStyle =
            "border-slate-200 bg-white text-slate-800 hover:border-violet-400 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:border-cyan-500/70 dark:hover:bg-slate-900";

          if (hasAnsweredCurrent) {
            if (isCorrectChoice) {
              choiceStyle =
                "border-emerald-500 bg-emerald-50/90 text-emerald-950 dark:border-emerald-500/80 dark:bg-emerald-950/35 dark:text-emerald-100";
            } else if (isSelected) {
              choiceStyle =
                "border-rose-500 bg-rose-50/90 text-rose-950 dark:border-rose-500/80 dark:bg-rose-950/35 dark:text-rose-100";
            } else {
              choiceStyle =
                "border-slate-200 bg-slate-50/50 text-slate-400 dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-500";
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={hasAnsweredCurrent}
              onClick={() => handleSelectOption(idx)}
              className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${choiceStyle}`}
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/25 font-mono text-xs font-semibold">
                  {OPTION_LABELS[idx]}
                </span>
                <span className="leading-snug">{option}</span>
              </div>

              {hasAnsweredCurrent && isCorrectChoice && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Correct</span>
                </span>
              )}
              {hasAnsweredCurrent && isSelected && !isCorrectChoice && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 shrink-0 dark:text-rose-400">
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Selected</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {hasAnsweredCurrent && (
        <div className="mt-5 flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/70">
          <div className="space-y-1">
            <p
              className={`text-xs font-semibold ${
                isCurrentCorrect
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-rose-700 dark:text-rose-400"
              }`}
            >
              {isCurrentCorrect ? "Correct answer" : "Not quite right"}
            </p>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {question.reason}
            </p>
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <span>
              {currentIndex + 1 >= questions.length ? "See Final Score" : "Next Question"}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
