import { Bookmark, Compass, History, MessageSquare, Moon, Sparkles, Sun } from "lucide-react";
import type { ThemeMode } from "../lib/storage";

export type AppView = "home" | "explanation" | "history";

interface NavbarProps {
  currentView: AppView;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (view: AppView, sectionAnchor?: string) => void;
  canOpenChat: boolean;
  isChatOpen: boolean;
  onToggleChat: () => void;
  onSurpriseMe: () => void;
  bookmarkCount: number;
}

export function Navbar({
  currentView,
  theme,
  onToggleTheme,
  onNavigate,
  canOpenChat,
  isChatOpen,
  onToggleChat,
  onSurpriseMe,
  bookmarkCount,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-slate-50/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#070B19]/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="font-display text-xl font-bold tracking-tight text-slate-900 transition-colors hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-md px-1 py-1 whitespace-nowrap shrink-0 dark:text-slate-100 dark:hover:text-cyan-300"
        >
          ConceptAI
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className={`inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-md px-1 ${
              currentView === "home"
                ? "text-violet-700 underline decoration-violet-500 decoration-2 underline-offset-8 dark:text-cyan-300 dark:decoration-cyan-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            }`}
          >
            <Compass className="h-4 w-4 hidden sm:inline-block" aria-hidden="true" />
            <span>Explore</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("home", "categories")}
            className="hidden md:inline-flex min-h-[40px] items-center text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-md px-1 dark:text-slate-400 dark:hover:text-slate-100"
          >
            Categories
          </button>

          <button
            type="button"
            onClick={() => onNavigate("history")}
            className={`inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-md px-1 ${
              currentView === "history"
                ? "text-violet-700 underline decoration-violet-500 decoration-2 underline-offset-8 dark:text-cyan-300 dark:decoration-cyan-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            }`}
          >
            <History className="h-4 w-4 hidden sm:inline-block" aria-hidden="true" />
            <span>History</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("history", "bookmarks")}
            className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-md px-1 dark:text-slate-400 dark:hover:text-slate-100"
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            <span className="tabular-nums">Saved ({bookmarkCount})</span>
          </button>
        </nav>

        {/* Zone 3: Theme Toggle + Single Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {canOpenChat ? (
            <button
              type="button"
              onClick={onToggleChat}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                isChatOpen
                  ? "bg-cyan-600 text-white hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
                  : "bg-violet-600 text-white hover:bg-violet-500 dark:bg-violet-600 dark:hover:bg-violet-500"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isChatOpen ? "Hide Q&A" : "Ask Follow-up"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSurpriseMe}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Random Concept</span>
              <span className="sm:hidden">Random</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
