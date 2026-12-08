import { Router } from "express";
import type { Request, Response } from "express";
import { getCachedExplanation, setCachedExplanation } from "./cache.ts";
import { CONCEPT_CATEGORIES } from "./concepts.ts";
import {
  ApiServiceError,
  generateConceptExplanation,
  generateConceptQuiz,
  streamConceptChat,
} from "./gemini.ts";
import { ipRateLimiter } from "./rateLimit.ts";
import { validateChatInput, validateExplainOrQuizInput } from "./validation.ts";

export const apiRouter = Router();

apiRouter.use(ipRateLimiter);

apiRouter.get("/concepts", (_req: Request, res: Response) => {
  res.json({
    categories: CONCEPT_CATEGORIES,
    totalCount: CONCEPT_CATEGORIES.reduce((sum, group) => sum + group.concepts.length, 0),
  });
});

apiRouter.post("/explain", async (req: Request, res: Response) => {
  const validation = validateExplainOrQuizInput(req.body);
  if (!validation.ok) {
    res.status(validation.status).json({ error: validation.error, code: "VALIDATION_ERROR" });
    return;
  }

  const { concept, level } = validation.data;
  const cached = getCachedExplanation(concept, level);
  if (cached) {
    res.setHeader("X-Cache", "HIT");
    res.json(cached);
    return;
  }

  try {
    const explanation = await generateConceptExplanation(concept, level);
    setCachedExplanation(concept, level, explanation);
    res.setHeader("X-Cache", "MISS");
    res.json(explanation);
  } catch (err) {
    if (err instanceof ApiServiceError) {
      res.status(err.status).json({ error: err.message, code: err.code });
      return;
    }
    res.status(500).json({ error: "Unexpected server error while generating explanation.", code: "INTERNAL_ERROR" });
  }
});

apiRouter.post("/quiz", async (req: Request, res: Response) => {
  const validation = validateExplainOrQuizInput(req.body);
  if (!validation.ok) {
    res.status(validation.status).json({ error: validation.error, code: "VALIDATION_ERROR" });
    return;
  }

  const { concept, level } = validation.data;

  try {
    const questions = await generateConceptQuiz(concept, level);
    res.json({ questions });
  } catch (err) {
    if (err instanceof ApiServiceError) {
      res.status(err.status).json({ error: err.message, code: err.code });
      return;
    }
    res.status(500).json({ error: "Unexpected server error while generating quiz.", code: "INTERNAL_ERROR" });
  }
});

apiRouter.post("/chat", async (req: Request, res: Response) => {
  const validation = validateChatInput(req.body);
  if (!validation.ok) {
    res.status(validation.status).json({ error: validation.error, code: "VALIDATION_ERROR" });
    return;
  }

  const { concept, level, history, message } = validation.data;

  try {
    const stream = await streamConceptChat({ concept, level, history, message });

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    let clientClosed = false;
    req.on("close", () => {
      clientClosed = true;
    });

    for await (const chunk of stream) {
      if (clientClosed) {
        break;
      }
      const text = chunk.text;
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    if (!clientClosed) {
      res.write("data: [DONE]\n\n");
      res.end();
    }
  } catch (err) {
    if (!res.headersSent) {
      if (err instanceof ApiServiceError) {
        res.status(err.status).json({ error: err.message, code: err.code });
        return;
      }
      res.status(500).json({ error: "Unexpected server error while streaming reply.", code: "INTERNAL_ERROR" });
      return;
    }

    const messageText =
      err instanceof ApiServiceError ? err.message : "Streaming interrupted. Please try again.";
    res.write(`data: ${JSON.stringify({ error: messageText })}\n\n`);
    res.end();
  }
});
