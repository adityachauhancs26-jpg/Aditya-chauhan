export type ExplanationLevel = "beginner" | "intermediate" | "expert";

export interface ChatTurn {
  role: "user" | "model";
  text: string;
}

export const MAX_CONCEPT_LENGTH = 100;
export const MAX_MESSAGE_LENGTH = 500;
export const MAX_HISTORY_TURNS = 30;
export const MAX_HISTORY_TEXT_LENGTH = 4000;

const VALID_LEVELS = new Set<string>(["beginner", "intermediate", "expert"]);

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: string };

export function normalizeConcept(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

export function validateExplainOrQuizInput(body: unknown): ValidationResult<{
  concept: string;
  level: ExplanationLevel;
}> {
  if (!body || typeof body !== "object") {
    return { ok: false, status: 400, error: "Request body must be a JSON object." };
  }

  const record = body as Record<string, unknown>;
  if (typeof record.concept !== "string") {
    return { ok: false, status: 400, error: "A concept string is required." };
  }

  const concept = normalizeConcept(record.concept);
  if (concept.length === 0) {
    return { ok: false, status: 400, error: "Please enter an AI concept to explore." };
  }
  if (concept.length > MAX_CONCEPT_LENGTH) {
    return {
      ok: false,
      status: 400,
      error: `Concept must be ${MAX_CONCEPT_LENGTH} characters or fewer (received ${concept.length}).`,
    };
  }

  if (typeof record.level !== "string" || !VALID_LEVELS.has(record.level)) {
    return {
      ok: false,
      status: 400,
      error: 'Level must be one of "beginner", "intermediate", or "expert".',
    };
  }

  return {
    ok: true,
    data: {
      concept,
      level: record.level as ExplanationLevel,
    },
  };
}

export function validateChatInput(body: unknown): ValidationResult<{
  concept: string;
  level: ExplanationLevel;
  history: ChatTurn[];
  message: string;
}> {
  const base = validateExplainOrQuizInput(body);
  if (!base.ok) {
    return base;
  }

  const record = body as Record<string, unknown>;

  if (typeof record.message !== "string") {
    return { ok: false, status: 400, error: "A follow-up message string is required." };
  }

  const message = record.message.trim();
  if (message.length === 0) {
    return { ok: false, status: 400, error: "Please enter a follow-up question." };
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      status: 400,
      error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer (received ${message.length}).`,
    };
  }

  const rawHistory = record.history;
  if (rawHistory !== undefined && !Array.isArray(rawHistory)) {
    return { ok: false, status: 400, error: "Chat history must be an array." };
  }

  const history: ChatTurn[] = [];
  if (Array.isArray(rawHistory)) {
    if (rawHistory.length > MAX_HISTORY_TURNS) {
      return {
        ok: false,
        status: 400,
        error: `Chat history cannot exceed ${MAX_HISTORY_TURNS} messages.`,
      };
    }

    for (const item of rawHistory) {
      if (!item || typeof item !== "object") {
        return { ok: false, status: 400, error: "Each chat history entry must be an object." };
      }
      const turn = item as Record<string, unknown>;
      if (turn.role !== "user" && turn.role !== "model") {
        return {
          ok: false,
          status: 400,
          error: 'Each chat history entry must have role "user" or "model".',
        };
      }
      if (typeof turn.text !== "string" || turn.text.trim().length === 0) {
        return {
          ok: false,
          status: 400,
          error: "Each chat history entry must contain non-empty text.",
        };
      }
      if (turn.text.length > MAX_HISTORY_TEXT_LENGTH) {
        return {
          ok: false,
          status: 400,
          error: `Chat history entry exceeds maximum length of ${MAX_HISTORY_TEXT_LENGTH} characters.`,
        };
      }
      history.push({ role: turn.role, text: turn.text.trim() });
    }
  }

  return {
    ok: true,
    data: {
      concept: base.data.concept,
      level: base.data.level,
      history,
      message,
    },
  };
}
