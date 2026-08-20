import express, { type Express, type Request, type Response } from "express";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { TaskStore, ValidationError } from "./store.js";
import type { UpdateTaskInput } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, "..", "public");

/**
 * Build the Express app. Kept separate from the network bootstrap in
 * `server.ts` so it can be imported directly by tests.
 */
export function createApp(store: TaskStore = new TaskStore()): Express {
  const app = express();
  app.use(express.json());

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok" });
  });

  app.get("/api/tasks", (_req: Request, res: Response) => {
    res.json(store.list());
  });

  app.post("/api/tasks", (req: Request, res: Response) => {
    const title = typeof req.body?.title === "string" ? req.body.title : "";
    try {
      const task = store.create({ title });
      res.status(201).json(task);
    } catch (err) {
      handleError(err, res);
    }
  });

  app.patch("/api/tasks/:id", (req: Request, res: Response) => {
    const id = req.params.id;
    if (!id) {
      res.status(400).json({ error: "missing task id" });
      return;
    }

    const update: UpdateTaskInput = {};
    if (typeof req.body?.title === "string") {
      update.title = req.body.title;
    }
    if (typeof req.body?.done === "boolean") {
      update.done = req.body.done;
    }

    try {
      const task = store.update(id, update);
      if (!task) {
        res.status(404).json({ error: "task not found" });
        return;
      }
      res.json(task);
    } catch (err) {
      handleError(err, res);
    }
  });

  app.delete("/api/tasks/:id", (req: Request, res: Response) => {
    const id = req.params.id;
    if (!id) {
      res.status(400).json({ error: "missing task id" });
      return;
    }

    const removed = store.remove(id);
    if (!removed) {
      res.status(404).json({ error: "task not found" });
      return;
    }
    res.status(204).end();
  });

  app.use(express.static(publicDir));

  return app;
}

function handleError(err: unknown, res: Response): void {
  if (err instanceof ValidationError) {
    res.status(400).json({ error: err.message });
    return;
  }
  res.status(500).json({ error: "internal server error" });
}
