import assert from "node:assert/strict";
import { test } from "node:test";
import type { AddressInfo } from "node:net";
import { createApp } from "./app.js";
import { TaskStore } from "./store.js";
import type { Task } from "./types.js";

/** Boot the app on an ephemeral port and return a base URL + teardown. */
async function startServer() {
  const app = createApp(new TaskStore());
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const { port } = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

test("health endpoint reports ok", async () => {
  const { baseUrl, close } = await startServer();
  try {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: "ok" });
  } finally {
    await close();
  }
});

test("full task lifecycle over HTTP", async () => {
  const { baseUrl, close } = await startServer();
  try {
    // Initially empty.
    let res = await fetch(`${baseUrl}/api/tasks`);
    assert.deepEqual(await res.json(), []);

    // Create.
    res = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "ship it" }),
    });
    assert.equal(res.status, 201);
    const created = (await res.json()) as Task;
    assert.equal(created.title, "ship it");
    assert.equal(created.done, false);

    // Toggle done.
    res = await fetch(`${baseUrl}/api/tasks/${created.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ done: true }),
    });
    assert.equal(res.status, 200);
    assert.equal(((await res.json()) as Task).done, true);

    // Delete.
    res = await fetch(`${baseUrl}/api/tasks/${created.id}`, { method: "DELETE" });
    assert.equal(res.status, 204);

    // Empty again.
    res = await fetch(`${baseUrl}/api/tasks`);
    assert.deepEqual(await res.json(), []);
  } finally {
    await close();
  }
});

test("rejects empty task titles with 400", async () => {
  const { baseUrl, close } = await startServer();
  try {
    const res = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "   " }),
    });
    assert.equal(res.status, 400);
  } finally {
    await close();
  }
});
