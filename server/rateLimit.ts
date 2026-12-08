import type { NextFunction, Request, Response } from "express";

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_REQUESTS_PER_WINDOW = 20;
const WINDOW_MS = 60 * 1000;
const buckets = new Map<string, Bucket>();

function extractClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim().length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket.remoteAddress || "unknown";
}

export function ipRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const now = Date.now();
  const ip = extractClientIp(req);

  // Periodic lightweight cleanup when map grows
  if (buckets.size > 2000) {
    for (const [key, b] of buckets.entries()) {
      if (now >= b.resetAt) {
        buckets.delete(key);
      }
    }
  }

  let bucket = buckets.get(ip);
  if (!bucket || now >= bucket.resetAt) {
    bucket = {
      count: 0,
      resetAt: now + WINDOW_MS,
    };
  }

  bucket.count += 1;
  buckets.set(ip, bucket);

  const remaining = Math.max(0, MAX_REQUESTS_PER_WINDOW - bucket.count);
  const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));

  res.setHeader("X-RateLimit-Limit", String(MAX_REQUESTS_PER_WINDOW));
  res.setHeader("X-RateLimit-Remaining", String(remaining));
  res.setHeader("X-RateLimit-Reset", String(Math.ceil(bucket.resetAt / 1000)));

  if (bucket.count > MAX_REQUESTS_PER_WINDOW) {
    res.setHeader("Retry-After", String(retryAfterSeconds));
    res.status(429).json({
      error: `Rate limit exceeded: maximum ${MAX_REQUESTS_PER_WINDOW} requests per minute per IP. Please try again in ${retryAfterSeconds}s.`,
      retryAfterSeconds,
    });
    return;
  }

  next();
}
