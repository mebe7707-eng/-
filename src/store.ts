import { randomUUID } from "node:crypto";
import type { CreateTaskInput, Task, UpdateTaskInput } from "./types.js";

/**
 * In-memory task store. Intentionally dependency-free so the starter runs
 * end-to-end without a database or external credentials. Swap this out for a
 * real datastore when the project grows.
 */
export class TaskStore {
  private tasks = new Map<string, Task>();

  list(): Task[] {
    return [...this.tasks.values()].sort((a, b) => a.createdAt - b.createdAt);
  }

  get(id: string): Task | undefined {
    return this.tasks.get(id);
  }

  create(input: CreateTaskInput): Task {
    const title = input.title.trim();
    if (title.length === 0) {
      throw new ValidationError("title must not be empty");
    }

    const task: Task = {
      id: randomUUID(),
      title,
      done: false,
      createdAt: Date.now(),
    };
    this.tasks.set(task.id, task);
    return task;
  }

  update(id: string, input: UpdateTaskInput): Task | undefined {
    const existing = this.tasks.get(id);
    if (!existing) {
      return undefined;
    }

    if (input.title !== undefined) {
      const title = input.title.trim();
      if (title.length === 0) {
        throw new ValidationError("title must not be empty");
      }
      existing.title = title;
    }

    if (input.done !== undefined) {
      existing.done = input.done;
    }

    this.tasks.set(id, existing);
    return existing;
  }

  remove(id: string): boolean {
    return this.tasks.delete(id);
  }

  /** Test/seed helper. */
  clear(): void {
    this.tasks.clear();
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}
