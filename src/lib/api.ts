import type {
  ChatTurn,
  ConceptsResponse,
  ExplanationData,
  ExplanationLevel,
  QuizResponse,
} from "../types/concept";

export class ApiClientError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = "API_ERROR") {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

function apiUrl(endpoint: string): string {
  const clean = endpoint.replace(/^\/+/, "");
  if (typeof document !== "undefined" && document.baseURI) {
    return new URL(clean, document.baseURI).toString();
  }
  return `/${clean}`;
}

async function parseErrorResponse(res: Response): Promise<ApiClientError> {
  try {
    const data = (await res.json()) as { error?: string; code?: string };
    return new ApiClientError(
      data.error || `Request failed with status ${res.status}.`,
      res.status,
      data.code || "API_ERROR",
    );
  } catch {
    if (res.status === 404) {
      return new ApiClientError(
        "The backend API endpoint was not found (404). Please ensure the ConceptAI server is running and try again.",
        404,
        "API_NOT_FOUND",
      );
    }
    return new ApiClientError(`Request failed with status ${res.status}.`, res.status, "API_ERROR");
  }
}

export async function fetchConcepts(signal?: AbortSignal): Promise<ConceptsResponse> {
  const res = await fetch(apiUrl("api/concepts"), { signal });
  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  return (await res.json()) as ConceptsResponse;
}

export async function fetchExplanation(
  concept: string,
  level: ExplanationLevel,
  signal?: AbortSignal,
): Promise<ExplanationData> {
  const res = await fetch(apiUrl("api/explain"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ concept, level }),
    signal,
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  return (await res.json()) as ExplanationData;
}

export async function fetchQuiz(
  concept: string,
  level: ExplanationLevel,
  signal?: AbortSignal,
): Promise<QuizResponse> {
  const res = await fetch(apiUrl("api/quiz"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ concept, level }),
    signal,
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  return (await res.json()) as QuizResponse;
}

export async function streamFollowUpChat(params: {
  concept: string;
  level: ExplanationLevel;
  history: ChatTurn[];
  message: string;
  onChunk: (chunkText: string) => void;
  signal?: AbortSignal;
}): Promise<void> {
  const res = await fetch(apiUrl("api/chat"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      concept: params.concept,
      level: params.level,
      history: params.history,
      message: params.message,
    }),
    signal: params.signal,
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  const reader = res.body?.getReader();
  if (!reader) {
    throw new ApiClientError("Streaming is not supported in this browser.", 500, "STREAM_UNSUPPORTED");
  }

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const rawEvent of events) {
      const lines = rawEvent.split("\n");
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) {
          continue;
        }
        const payload = trimmed.slice(5).trim();
        if (payload === "[DONE]") {
          return;
        }
        try {
          const parsed = JSON.parse(payload) as { text?: string; error?: string };
          if (parsed.error) {
            throw new ApiClientError(parsed.error, 502, "STREAM_ERROR");
          }
          if (parsed.text) {
            params.onChunk(parsed.text);
          }
        } catch (err) {
          if (err instanceof ApiClientError) {
            throw err;
          }
        }
      }
    }
  }
}
