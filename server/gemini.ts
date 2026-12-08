import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";
import type { ExplanationPayload } from "./cache.ts";
import type { ChatTurn, ExplanationLevel } from "./validation.ts";

const GEMINI_MODEL = "gemini-4-hydrogen";

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  reason: string;
}

export class ApiServiceError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "ApiServiceError";
    this.status = status;
    this.code = code;
  }
}

let cachedClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new ApiServiceError(
      "The Gemini API key is not configured on the server. Please set GEMINI_API_KEY in Settings > Secrets.",
      503,
      "MISSING_API_KEY",
    );
  }

  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  return cachedClient;
}

function mapGeminiError(err: unknown): ApiServiceError {
  if (err instanceof ApiServiceError) {
    return err;
  }

  const errRecord = err && typeof err === "object" ? (err as Record<string, unknown>) : null;
  const rawMessage = err instanceof Error ? err.message : String(err);
  const explicitStatus =
    typeof errRecord?.status === "number"
      ? errRecord.status
      : typeof errRecord?.code === "number"
        ? errRecord.code
        : undefined;
  const jsonCodeMatch = rawMessage.match(/"code"\s*:\s*(400|401|403|404|429|500|503)\b/);
  const detectedStatus = explicitStatus ?? (jsonCodeMatch ? Number(jsonCodeMatch[1]) : 502);

  if (rawMessage.includes("API_KEY_INVALID") || rawMessage.includes("PERMISSION_DENIED")) {
    return new ApiServiceError(
      "The server Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.",
      503,
      "INVALID_API_KEY",
    );
  }

  if (detectedStatus === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
    return new ApiServiceError(
      "AI service quota is temporarily busy. Please wait a few seconds and retry.",
      429,
      "UPSTREAM_RATE_LIMIT",
    );
  }

  if (detectedStatus === 503 || rawMessage.includes("UNAVAILABLE")) {
    return new ApiServiceError(
      "The AI model is experiencing temporary high demand. Please wait a moment and click Retry.",
      503,
      "UPSTREAM_UNAVAILABLE",
    );
  }

  return new ApiServiceError(
    "Unable to generate a response right now. Please try again.",
    detectedStatus >= 400 && detectedStatus < 600 ? detectedStatus : 502,
    "GEMINI_ERROR",
  );
}

async function withTransientRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = msg.includes("503") || msg.includes("UNAVAILABLE");
      if (!isTransient || attempt >= maxRetries) {
        throw err;
      }
      const delayMs = 600 * Math.pow(2, attempt);
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

const LEVEL_GUIDANCE: Record<ExplanationLevel, string> = {
  beginner:
    "Write for a curious high-school or first-year student with zero technical background. Use everyday language, avoid heavy math/jargon, and define any necessary term immediately.",
  intermediate:
    "Write for an undergraduate CS or STEM student who understands basic programming and data concepts. Explain mechanisms, trade-offs, and architecture clearly without obscuring intuition.",
  expert:
    "Write for a machine learning practitioner or researcher. Include precise technical mechanisms, mathematical/architectural subtleties, failure modes, and engineering trade-offs.",
};

interface ExplainSchemaResponse extends ExplanationPayload {
  isAiTopic: boolean;
  refusalMessage: string;
}

interface QuizSchemaResponse {
  isAiTopic: boolean;
  refusalMessage: string;
  questions: QuizQuestion[];
}

export async function generateConceptExplanation(
  concept: string,
  level: ExplanationLevel,
): Promise<ExplanationPayload> {
  const ai = getAiClient();

  try {
    const response = await withTransientRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Explain the concept "${concept}" at the "${level}" level.`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction: [
          "You are ConceptAI, a friendly, accurate educator that explains Artificial Intelligence concepts clearly.",
          "First decide if the requested concept is genuinely related to Artificial Intelligence, Machine Learning, Deep Learning, Data Science, Natural Language Processing, Computer Vision, Robotics AI, or AI Ethics/Safety.",
          'If it is NOT related to AI (for example: cooking, celebrity gossip, unrelated history, sports, general non-AI trivia), set isAiTopic to false, write a polite 1-2 sentence refusalMessage explaining that ConceptAI focuses exclusively on Artificial Intelligence topics and inviting the user to try an AI concept like "Neural Networks" or "Transformers", and fill other fields with brief empty/placeholder values.',
          "If it IS related to AI, set isAiTopic to true, set refusalMessage to empty string, and populate every field clearly and accurately.",
          LEVEL_GUIDANCE[level],
          "Keep explanation concise and well-structured (2 to 3 clear paragraphs separated by blank lines).",
          "Provide exactly 3 concrete realWorldExamples, 4 to 5 sequential steps in howItWorks, 3 commonMisconceptions (each stating the myth and the reality), and 3 to 4 clickable relatedConcepts.",
        ].join(" "),
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isAiTopic: {
              type: Type.BOOLEAN,
              description: "Whether the requested concept is related to Artificial Intelligence.",
            },
            refusalMessage: {
              type: Type.STRING,
              description: "Polite refusal message when isAiTopic is false, otherwise empty string.",
            },
            title: {
              type: Type.STRING,
              description: "Clean, properly capitalized title of the AI concept.",
            },
            oneLineSummary: {
              type: Type.STRING,
              description: "A single crisp sentence summarizing the concept.",
            },
            explanation: {
              type: Type.STRING,
              description: "Clear multi-paragraph explanation tailored to the requested level.",
            },
            analogy: {
              type: Type.STRING,
              description: "A vivid, memorable everyday analogy that illuminates the core idea.",
            },
            realWorldExamples: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly 3 concrete real-world applications or examples.",
            },
            howItWorks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  step: { type: Type.STRING, description: "Short step title." },
                  description: { type: Type.STRING, description: "Clear 1-2 sentence step detail." },
                },
                required: ["step", "description"],
              },
              description: "4 to 5 sequential steps showing how the concept operates.",
            },
            commonMisconceptions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Common myths or misunderstandings paired with corrections.",
            },
            relatedConcepts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 to 4 related AI concept names a learner should explore next.",
            },
          },
          required: [
            "isAiTopic",
            "refusalMessage",
            "title",
            "oneLineSummary",
            "explanation",
            "analogy",
            "realWorldExamples",
            "howItWorks",
            "commonMisconceptions",
            "relatedConcepts",
          ],
        },
      },
    }),
    );

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      throw new ApiServiceError("Received an empty response from the AI model.", 502, "EMPTY_RESPONSE");
    }

    const parsed = JSON.parse(rawText) as ExplainSchemaResponse;

    if (!parsed.isAiTopic) {
      const refusal =
        parsed.refusalMessage?.trim() ||
        `"${concept}" doesn't appear to be an Artificial Intelligence topic. ConceptAI focuses on AI concepts—try asking about Neural Networks, Transformers, or Gradient Descent!`;
      throw new ApiServiceError(refusal, 422, "OFF_TOPIC");
    }

    return {
      title: parsed.title?.trim() || concept,
      oneLineSummary: parsed.oneLineSummary?.trim() || "",
      explanation: parsed.explanation?.trim() || "",
      analogy: parsed.analogy?.trim() || "",
      realWorldExamples: Array.isArray(parsed.realWorldExamples)
        ? parsed.realWorldExamples.slice(0, 3).map((item) => String(item).trim()).filter(Boolean)
        : [],
      howItWorks: Array.isArray(parsed.howItWorks)
        ? parsed.howItWorks
            .filter((item) => item && item.step && item.description)
            .map((item) => ({
              step: String(item.step).trim(),
              description: String(item.description).trim(),
            }))
        : [],
      commonMisconceptions: Array.isArray(parsed.commonMisconceptions)
        ? parsed.commonMisconceptions.map((item) => String(item).trim()).filter(Boolean)
        : [],
      relatedConcepts: Array.isArray(parsed.relatedConcepts)
        ? parsed.relatedConcepts.map((item) => String(item).trim()).filter(Boolean)
        : [],
    };
  } catch (err) {
    throw mapGeminiError(err);
  }
}

export async function generateConceptQuiz(
  concept: string,
  level: ExplanationLevel,
): Promise<QuizQuestion[]> {
  const ai = getAiClient();

  try {
    const response = await withTransientRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Create a 5-question multiple-choice quiz on "${concept}" at the "${level}" level.`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction: [
          "You are ConceptAI's quiz generator.",
          "First verify if the topic is related to Artificial Intelligence, Machine Learning, Deep Learning, or AI Ethics.",
          "If it is NOT an AI topic, set isAiTopic to false, supply a polite refusalMessage, and return an empty questions array.",
          "If it IS an AI topic, set isAiTopic to true and generate exactly 5 clear, unambiguous multiple-choice questions.",
          LEVEL_GUIDANCE[level],
          "Each question must have exactly 4 distinct options, a valid correctIndex (0, 1, 2, or 3), and a concise 1-2 sentence reason explaining why that answer is correct.",
          "Vary which index (0-3) holds the correct answer across the 5 questions.",
        ].join(" "),
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isAiTopic: { type: Type.BOOLEAN },
            refusalMessage: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  reason: { type: Type.STRING },
                },
                required: ["question", "options", "correctIndex", "reason"],
              },
            },
          },
          required: ["isAiTopic", "refusalMessage", "questions"],
        },
      },
    }),
    );

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      throw new ApiServiceError("Received an empty quiz response from the AI model.", 502, "EMPTY_RESPONSE");
    }

    const parsed = JSON.parse(rawText) as QuizSchemaResponse;

    if (!parsed.isAiTopic) {
      const refusal =
        parsed.refusalMessage?.trim() ||
        `"${concept}" is outside the scope of Artificial Intelligence. Please choose an AI concept to generate a quiz.`;
      throw new ApiServiceError(refusal, 422, "OFF_TOPIC");
    }

    const sanitized = (Array.isArray(parsed.questions) ? parsed.questions : [])
      .slice(0, 5)
      .map((q) => {
        const options = Array.isArray(q.options)
          ? q.options.slice(0, 4).map((opt) => String(opt).trim())
          : [];
        const rawIdx = Number.isInteger(q.correctIndex) ? q.correctIndex : 0;
        const correctIndex = rawIdx >= 0 && rawIdx < options.length ? rawIdx : 0;
        return {
          question: String(q.question || "").trim(),
          options,
          correctIndex,
          reason: String(q.reason || "").trim(),
        };
      })
      .filter((q) => q.question.length > 0 && q.options.length === 4);

    if (sanitized.length === 0) {
      throw new ApiServiceError("Could not generate valid quiz questions. Please retry.", 502, "INVALID_QUIZ");
    }

    return sanitized;
  } catch (err) {
    throw mapGeminiError(err);
  }
}

export async function streamConceptChat(params: {
  concept: string;
  level: ExplanationLevel;
  history: ChatTurn[];
  message: string;
}): Promise<AsyncIterable<GenerateContentResponse>> {
  const ai = getAiClient();
  const { concept, level, history, message } = params;

  try {
    const chat = ai.chats.create({
      model: GEMINI_MODEL,
      history: history.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      })),
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction: [
          `You are ConceptAI, helping a student understand "${concept}" at the "${level}" level.`,
          LEVEL_GUIDANCE[level],
          "Answer follow-up questions clearly, concisely, and accurately in plain, friendly prose (short paragraphs or bullet points when helpful).",
          "Stay strictly on the topic of Artificial Intelligence and closely connected computer science / math foundations.",
          "If the user's message is unrelated to AI (e.g., cooking, entertainment, general personal advice, non-AI trivia), politely decline and gently steer them back to AI concepts.",
        ].join(" "),
      },
    });

    return await withTransientRetry(() => chat.sendMessageStream({ message }));
  } catch (err) {
    throw mapGeminiError(err);
  }
}
