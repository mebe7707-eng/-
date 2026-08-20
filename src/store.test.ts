import assert from "node:assert/strict";
import { test } from "node:test";
import { TaskStore, ValidationError } from "./store.js";

test("create adds a task with defaults", () => {
  const store = new TaskStore();
  const task = store.create({ title: "  write docs  " });

  assert.equal(task.title, "write docs");
  assert.equal(task.done, false);
  assert.ok(task.id.length > 0);
  assert.equal(store.list().length, 1);
});

test("create rejects empty titles", () => {
  const store = new TaskStore();
  assert.throws(() => store.create({ title: "   " }), ValidationError);
});

test("update toggles done and edits title", () => {
  const store = new TaskStore();
  const task = store.create({ title: "task" });

  const updated = store.update(task.id, { done: true, title: "renamed" });
  assert.equal(updated?.done, true);
  assert.equal(updated?.title, "renamed");
});

test("update returns undefined for unknown id", () => {
  const store = new TaskStore();
  assert.equal(store.update("missing", { done: true }), undefined);
});

test("remove deletes an existing task", () => {
  const store = new TaskStore();
  const task = store.create({ title: "task" });

  assert.equal(store.remove(task.id), true);
  assert.equal(store.remove(task.id), false);
  assert.equal(store.list().length, 0);
});

test("list is ordered by creation time", () => {
  const store = new TaskStore();
  const first = store.create({ title: "first" });
  const second = store.create({ title: "second" });

  const ids = store.list().map((t) => t.id);
  assert.deepEqual(ids, [first.id, second.id]);
});
