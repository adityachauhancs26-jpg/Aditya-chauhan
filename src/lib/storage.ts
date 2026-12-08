import type { ExplanationLevel, SavedConceptEntry } from "../types/concept";

const HISTORY_KEY = "conceptai:history:v1";
const BOOKMARKS_KEY = "conceptai:bookmarks:v1";
const THEME_KEY = "conceptai:theme:v1";
const MAX_HISTORY_ITEMS = 25;

export type ThemeMode = "dark" | "light";

export function loadTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return "dark";
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage access errors
  }
}

function readEntries(key: string): SavedConceptEntry[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is SavedConceptEntry =>
        Boolean(item) &&
        typeof item.concept === "string" &&
        typeof item.title === "string" &&
        typeof item.level === "string" &&
        typeof item.viewedAt === "number",
    );
  } catch {
    return [];
  }
}

function writeEntries(key: string, entries: SavedConceptEntry[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(entries));
  } catch {
    // Ignore storage access errors
  }
}

export function loadHistory(): SavedConceptEntry[] {
  return readEntries(HISTORY_KEY).sort((a, b) => b.viewedAt - a.viewedAt);
}

export function addToHistory(entry: {
  concept: string;
  title: string;
  oneLineSummary: string;
  level: ExplanationLevel;
}): SavedConceptEntry[] {
  const normalized = entry.concept.trim().toLowerCase();
  const existing = loadHistory().filter(
    (item) => !(item.concept.trim().toLowerCase() === normalized && item.level === entry.level),
  );
  const next: SavedConceptEntry[] = [
    {
      concept: entry.concept.trim(),
      title: entry.title,
      oneLineSummary: entry.oneLineSummary,
      level: entry.level,
      viewedAt: Date.now(),
    },
    ...existing,
  ].slice(0, MAX_HISTORY_ITEMS);

  writeEntries(HISTORY_KEY, next);
  return next;
}

export function clearHistory(): SavedConceptEntry[] {
  writeEntries(HISTORY_KEY, []);
  return [];
}

export function loadBookmarks(): SavedConceptEntry[] {
  return readEntries(BOOKMARKS_KEY).sort((a, b) => b.viewedAt - a.viewedAt);
}

export function isBookmarked(bookmarks: SavedConceptEntry[], concept: string, level: ExplanationLevel): boolean {
  const normalized = concept.trim().toLowerCase();
  return bookmarks.some(
    (item) => item.concept.trim().toLowerCase() === normalized && item.level === level,
  );
}

export function toggleBookmark(entry: {
  concept: string;
  title: string;
  oneLineSummary: string;
  level: ExplanationLevel;
}): { bookmarks: SavedConceptEntry[]; saved: boolean } {
  const normalized = entry.concept.trim().toLowerCase();
  const existing = loadBookmarks();
  const alreadySaved = existing.some(
    (item) => item.concept.trim().toLowerCase() === normalized && item.level === entry.level,
  );

  if (alreadySaved) {
    const next = existing.filter(
      (item) => !(item.concept.trim().toLowerCase() === normalized && item.level === entry.level),
    );
    writeEntries(BOOKMARKS_KEY, next);
    return { bookmarks: next, saved: false };
  }

  const next: SavedConceptEntry[] = [
    {
      concept: entry.concept.trim(),
      title: entry.title,
      oneLineSummary: entry.oneLineSummary,
      level: entry.level,
      viewedAt: Date.now(),
    },
    ...existing,
  ];
  writeEntries(BOOKMARKS_KEY, next);
  return { bookmarks: next, saved: true };
}

export function removeBookmark(concept: string, level: ExplanationLevel): SavedConceptEntry[] {
  const normalized = concept.trim().toLowerCase();
  const next = loadBookmarks().filter(
    (item) => !(item.concept.trim().toLowerCase() === normalized && item.level === level),
  );
  writeEntries(BOOKMARKS_KEY, next);
  return next;
}
