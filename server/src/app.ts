import cors from "cors";
import express from "express";
import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { env } from "./config/env";
import { errorHandler } from "./middleware/error-handler";
import { adminRouter } from "./routes/admin";
import { applicantsRouter } from "./routes/applicants";

export function createApp() {
  const app = express();
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const clientDistPath = path.resolve(currentDir, "../../client/dist");
  const hasClientBuild = existsSync(path.join(clientDistPath, "index.html"));

  app.use(
    cors({
      origin: env.NODE_ENV === "production" ? true : env.CLIENT_URL
    })
  );
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({
      success: true,
      data: {
        status: "ok"
      }
    });
  });

  app.use("/api/admin", adminRouter);
  app.use("/api/applicants", applicantsRouter);

  if (hasClientBuild) {
    app.use(express.static(clientDistPath));

    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api/")) {
        return next();
      }

      return res.sendFile(path.join(clientDistPath, "index.html"));
    });
  }

  app.use(errorHandler);

  return app;
}
