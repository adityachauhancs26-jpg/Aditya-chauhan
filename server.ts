import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { apiRouter } from "./server/routes.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === "production";

  app.set("trust proxy", true);
  app.use(express.json({ limit: "1mb" }));

  // Handle malformed JSON payloads cleanly
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (err instanceof SyntaxError && "body" in err) {
        res.status(400).json({ error: "Invalid JSON payload.", code: "INVALID_JSON" });
        return;
      }
      next(err);
    },
  );

  app.use("/api", apiRouter);

  // Return JSON 404 for unknown API paths
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found.", code: "NOT_FOUND" });
  });

  let viteMounted = false;
  if (!isProd) {
    try {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
      viteMounted = true;
    } catch {
      viteMounted = false;
    }
  }

  if (!viteMounted) {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ConceptAI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start ConceptAI server:", err);
  process.exit(1);
});
