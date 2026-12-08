import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { motion } from "motion/react";
import { ArrowRight, Search, X } from "lucide-react";
import type {
  ConceptCategoryGroup,
  ConceptCategoryName,
  ExplanationLevel,
} from "../types/concept";
import { ErrorBanner } from "./ErrorBanner";
import { LevelSelector } from "./LevelSelector";
import { CatalogSkeleton } from "./Skeletons";

interface HomeViewProps {
  categories: ConceptCategoryGroup[];
  loadingCatalog: boolean;
  catalogError: string | null;
  onRetryCatalog: () => void;
  level: ExplanationLevel;
  onLevelChange: (level: ExplanationLevel) => void;
  onSelectConcept: (concept: string, level?: ExplanationLevel) => void;
}

const ALL_CATEGORIES = "All" as const;
type CategoryFilter = typeof ALL_CATEGORIES | ConceptCategoryName;

export function HomeView({
  categories,
  loadingCatalog,
  catalogError,
  onRetryCatalog,
  level,
  onLevelChange,
  onSelectConcept,
}: HomeViewProps) {
  const [query, setQuery] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>(ALL_CATEGORIES);

  const trimmedQuery = query.trim();

  const filteredGroups = useMemo(() => {
    const q = trimmedQuery.toLowerCase();
    return categories
      .filter((group) => selectedCategory === ALL_CATEGORIES || group.category === selectedCategory)
      .map((group) => {
        if (!q) {
          return group;
        }
        return {
          ...group,
          concepts: group.concepts.filter(
            (item) =>
              item.name.toLowerCase().includes(q) ||
              item.shortDescription.toLowerCase().includes(q) ||
              item.category.toLowerCase().includes(q),
          ),
        };
      })
      .filter((group) => group.concepts.length > 0);
  }, [categories, selectedCategory, trimmedQuery]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!trimmedQuery) {
      setInputError("Type an AI concept to explain, or pick any card below.");
      return;
    }
    if (trimmedQuery.length > 100) {
      setInputError("Concept query must be 100 characters or fewer.");
      return;
    }
    setInputError(null);
    onSelectConcept(trimmedQuery, level);
  };

  const categoryTabs: CategoryFilter[] = [
    ALL_CATEGORIES,
    ...categories.map((g) => g.category),
  ];

  return (
    <div className="space-y-14">
      {/* Hero Section */}
      <section className="pt-4 sm:pt-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium text-violet-700 dark:text-cyan-300">
            Interactive AI Learning Guide
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-slate-900 text-balance dark:text-white">
            Understand AI, one concept at a time
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Explore plain-language explanations, step-by-step diagrams, quick quizzes, and follow-up Q&amp;A tailored to your current level.
          </p>

          {/* Search Form */}
          <form onSubmit={handleSubmit} className="mt-8" noValidate>
            <div className="relative flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm transition-colors focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-500/20 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0E1528] dark:focus-within:border-cyan-400 dark:focus-within:ring-cyan-400/20">
              <div className="relative flex flex-1 items-center">
                <Search
                  className="pointer-events-none ml-3 h-5 w-5 shrink-0 text-slate-400 dark:text-slate-500"
                  aria-hidden="true"
                />
                <label htmlFor="concept-search-input" className="sr-only">
                  Search any AI concept
                </label>
                <input
                  id="concept-search-input"
                  type="text"
                  value={query}
                  maxLength={100}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (inputError) setInputError(null);
                  }}
                  placeholder="Ask about any AI concept (e.g., Transformers, RAG, Backpropagation)..."
                  className="w-full bg-transparent px-3 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setInputError(null);
                    }}
                    aria-label="Clear search"
                    className="mr-1 inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0E1528]"
              >
                <span>Explain Concept</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-2 flex min-h-[20px] items-center justify-between px-1 text-xs">
              {inputError ? (
                <p className="text-rose-600 dark:text-rose-400" role="alert">
                  {inputError}
                </p>
              ) : (
                <p className="text-slate-500 dark:text-slate-400">
                  Press Enter to generate an explanation for any AI topic.
                </p>
              )}
              <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500">
                {query.length}/100
              </span>
            </div>
          </form>

          {/* Depth Level Selector */}
          <div className="mt-6 flex flex-col items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Choose explanation depth
            </span>
            <LevelSelector value={level} onChange={onLevelChange} />
          </div>
        </div>
      </section>

      {/* Concept Catalog by Category */}
      <section id="categories" className="space-y-8 scroll-mt-24">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Browse Core AI Concepts
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              20 foundational topics curated across five key areas of artificial intelligence.
            </p>
          </div>

          {/* Interactive Category Filter Bar */}
          {categories.length > 0 && (
            <div
              role="tablist"
              aria-label="Filter concepts by category"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
            >
              {categoryTabs.map((tab) => {
                const isActive = selectedCategory === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(tab)}
                    className={`inline-flex min-h-[38px] items-center rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                      isActive
                        ? "bg-slate-900 text-white dark:bg-cyan-500 dark:text-slate-950"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {loadingCatalog ? (
          <CatalogSkeleton />
        ) : catalogError ? (
          <ErrorBanner message={catalogError} onRetry={onRetryCatalog} />
        ) : filteredGroups.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900/60">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              No matching presets for &ldquo;{trimmedQuery}&rdquo;
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              You can still ask ConceptAI to explain &ldquo;{trimmedQuery}&rdquo; directly at your chosen level.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {trimmedQuery && (
                <button
                  type="button"
                  onClick={() => onSelectConcept(trimmedQuery, level)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                >
                  <span>Explain &ldquo;{trimmedQuery}&rdquo;</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory(ALL_CATEGORIES);
                }}
                className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Reset Filter
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {filteredGroups.map((group) => (
              <motion.div
                key={group.category}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {group.category}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {group.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {group.concepts.map((concept) => (
                    <button
                      key={concept.id}
                      type="button"
                      onClick={() => onSelectConcept(concept.name, level)}
                      className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-violet-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-800 dark:bg-[#0E1528] dark:hover:border-cyan-400/70"
                    >
                      <div>
                        <p className="text-xs font-medium text-violet-700 dark:text-cyan-400">
                          {concept.category}
                        </p>
                        <h4 className="mt-1.5 font-display text-base font-semibold leading-snug text-slate-900 group-hover:text-violet-700 dark:text-slate-100 dark:group-hover:text-cyan-300">
                          {concept.name}
                        </h4>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {concept.shortDescription}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors group-hover:text-violet-700 dark:text-slate-400 dark:group-hover:text-cyan-300">
                        <span>Explore concept</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
