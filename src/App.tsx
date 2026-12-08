import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ExplanationView } from "./components/ExplanationView";
import { HistoryView } from "./components/HistoryView";
import { HomeView } from "./components/HomeView";
import { Navbar } from "./components/Navbar";
import type { AppView } from "./components/Navbar";
import { ApiClientError, fetchConcepts, fetchExplanation } from "./lib/api";
import {
  addToHistory,
  clearHistory,
  isBookmarked,
  loadBookmarks,
  loadHistory,
  loadTheme,
  removeBookmark,
  saveTheme,
  toggleBookmark,
} from "./lib/storage";
import type { ThemeMode } from "./lib/storage";
import type {
  ConceptCategoryGroup,
  ExplanationData,
  ExplanationLevel,
  SavedConceptEntry,
} from "./types/concept";

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [view, setView] = useState<AppView>("home");
  const [historyTab, setHistoryTab] = useState<"all" | "bookmarks">("all");

  // Concept catalog state
  const [categories, setCategories] = useState<ConceptCategoryGroup[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  // Active explanation state
  const [selectedConcept, setSelectedConcept] = useState("");
  const [level, setLevel] = useState<ExplanationLevel>("beginner");
  const [explanation, setExplanation] = useState<ExplanationData | null>(null);
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const [explanationError, setExplanationError] = useState<{
    message: string;
    code?: string;
  } | null>(null);

  // Chat panel state
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Saved local state
  const [history, setHistory] = useState<SavedConceptEntry[]>(() => loadHistory());
  const [bookmarks, setBookmarks] = useState<SavedConceptEntry[]>(() => loadBookmarks());

  const activeRequestRef = useRef<AbortController | null>(null);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    saveTheme(theme);
  }, [theme]);

  const loadCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    setCatalogError(null);
    try {
      const data = await fetchConcepts();
      setCategories(data.categories);
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : "Could not load the concept catalog. Please try again.";
      setCatalogError(msg);
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const openConceptExplanation = useCallback(
    async (concept: string, targetLevel: ExplanationLevel) => {
      const trimmed = concept.trim();
      if (!trimmed) return;

      activeRequestRef.current?.abort();
      const controller = new AbortController();
      activeRequestRef.current = controller;

      setSelectedConcept(trimmed);
      setLevel(targetLevel);
      setView("explanation");
      setLoadingExplanation(true);
      setExplanationError(null);
      setExplanation(null);
      window.scrollTo({ top: 0, behavior: "smooth" });

      try {
        const result = await fetchExplanation(trimmed, targetLevel, controller.signal);
        if (controller.signal.aborted) return;

        setExplanation(result);
        const updatedHistory = addToHistory({
          concept: trimmed,
          title: result.title,
          oneLineSummary: result.oneLineSummary,
          level: targetLevel,
        });
        setHistory(updatedHistory);
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof ApiClientError) {
          setExplanationError({ message: err.message, code: err.code });
        } else {
          setExplanationError({
            message: "Unable to load explanation right now. Please try again.",
          });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingExplanation(false);
        }
      }
    },
    [],
  );

  const handleNavigate = (nextView: AppView, anchor?: string) => {
    setView(nextView);
    if (nextView === "history") {
      setHistoryTab(anchor === "bookmarks" ? "bookmarks" : "all");
    }
    if (nextView !== "explanation") {
      setIsChatOpen(false);
    }

    if (anchor) {
      setTimeout(() => {
        const el = document.getElementById(anchor);
        el?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const allCatalogConcepts = useMemo(
    () => categories.flatMap((group) => group.concepts),
    [categories],
  );

  const handleSurpriseMe = () => {
    if (allCatalogConcepts.length === 0) {
      void openConceptExplanation("Transformers", level);
      return;
    }
    const randomItem =
      allCatalogConcepts[Math.floor(Math.random() * allCatalogConcepts.length)];
    void openConceptExplanation(randomItem.name, level);
  };

  const handleExplanationLevelChange = (nextLevel: ExplanationLevel) => {
    if (nextLevel === level) return;
    setLevel(nextLevel);
    if (selectedConcept) {
      void openConceptExplanation(selectedConcept, nextLevel);
    }
  };

  const currentBookmarked = useMemo(() => {
    if (!selectedConcept) return false;
    return isBookmarked(bookmarks, selectedConcept, level);
  }, [bookmarks, selectedConcept, level]);

  const handleToggleBookmark = () => {
    if (!explanation || !selectedConcept) return;
    const { bookmarks: next } = toggleBookmark({
      concept: selectedConcept,
      title: explanation.title,
      oneLineSummary: explanation.oneLineSummary,
      level,
    });
    setBookmarks(next);
  };

  const handleRemoveBookmark = (concept: string, itemLevel: ExplanationLevel) => {
    setBookmarks(removeBookmark(concept, itemLevel));
  };

  const handleClearHistory = () => {
    setHistory(clearHistory());
  };

  const canOpenChat =
    view === "explanation" && Boolean(explanation) && !loadingExplanation && !explanationError;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#070B19] dark:text-slate-100">
      <Navbar
        currentView={view}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        onNavigate={handleNavigate}
        canOpenChat={canOpenChat}
        isChatOpen={isChatOpen}
        onToggleChat={() => setIsChatOpen((prev) => !prev)}
        onSurpriseMe={handleSurpriseMe}
        bookmarkCount={bookmarks.length}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {view === "home" && (
          <HomeView
            categories={categories}
            loadingCatalog={loadingCatalog}
            catalogError={catalogError}
            onRetryCatalog={() => void loadCatalog()}
            level={level}
            onLevelChange={setLevel}
            onSelectConcept={(concept, chosenLevel) =>
              void openConceptExplanation(concept, chosenLevel ?? level)
            }
          />
        )}

        {view === "explanation" && (
          <ExplanationView
            conceptQuery={selectedConcept}
            level={level}
            onLevelChange={handleExplanationLevelChange}
            data={explanation}
            loading={loadingExplanation}
            error={explanationError}
            onRetry={() => void openConceptExplanation(selectedConcept, level)}
            onBack={() => handleNavigate("home")}
            onSelectConcept={(concept) => void openConceptExplanation(concept, level)}
            isBookmarked={currentBookmarked}
            onToggleBookmark={handleToggleBookmark}
            isChatOpen={isChatOpen}
            onToggleChat={() => setIsChatOpen((prev) => !prev)}
            onCloseChat={() => setIsChatOpen(false)}
          />
        )}

        {view === "history" && (
          <HistoryView
            history={history}
            bookmarks={bookmarks}
            initialTab={historyTab}
            onOpenConcept={(concept, savedLevel) =>
              void openConceptExplanation(concept, savedLevel)
            }
            onRemoveBookmark={handleRemoveBookmark}
            onClearHistory={handleClearHistory}
            onGoExplore={() => handleNavigate("home")}
          />
        )}
      </main>

      <footer className="border-t border-slate-200/80 py-6 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <p>ConceptAI — Clear explanations for artificial intelligence learners.</p>
          <p>Bookmarked topics and history are stored locally in your browser.</p>
        </div>
      </footer>
    </div>
  );
}
