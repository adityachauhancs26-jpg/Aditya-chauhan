import type { ExplanationLevel } from "./validation.ts";

export interface HowItWorksStep {
  step: string;
  description: string;
}

export interface ExplanationPayload {
  title: string;
  oneLineSummary: string;
  explanation: string;
  analogy: string;
  realWorldExamples: string[];
  howItWorks: HowItWorksStep[];
  commonMisconceptions: string[];
  relatedConcepts: string[];
}

interface CacheEntry {
  value: ExplanationPayload;
  expiresAt: number;
}

const ONE_HOUR_MS = 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 500;

const explanationCache = new Map<string, CacheEntry>();

function buildKey(concept: string, level: ExplanationLevel): string {
  return `${concept.trim().toLowerCase().replace(/\s+/g, " ")}::${level}`;
}

export function getCachedExplanation(
  concept: string,
  level: ExplanationLevel,
): ExplanationPayload | null {
  const key = buildKey(concept, level);
  const entry = explanationCache.get(key);
  if (!entry) {
    return null;
  }

  if (Date.now() > entry.expiresAt) {
    explanationCache.delete(key);
    return null;
  }

  return entry.value;
}

export function setCachedExplanation(
  concept: string,
  level: ExplanationLevel,
  value: ExplanationPayload,
): void {
  const now = Date.now();

  // Evict expired entries first if cache is approaching capacity
  if (explanationCache.size >= MAX_CACHE_ENTRIES) {
    for (const [k, v] of explanationCache.entries()) {
      if (now > v.expiresAt) {
        explanationCache.delete(k);
      }
    }
  }

  // If still at capacity, remove oldest inserted key
  if (explanationCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = explanationCache.keys().next().value;
    if (oldestKey !== undefined) {
      explanationCache.delete(oldestKey);
    }
  }

  const key = buildKey(concept, level);
  explanationCache.set(key, {
    value,
    expiresAt: now + ONE_HOUR_MS,
  });
}
