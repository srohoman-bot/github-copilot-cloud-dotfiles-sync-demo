import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../app.js";
import { createStore } from "../store.js";

async function withApp(run) {
  const dir = mkdtempSync(join(tmpdir(), "task-board-"));
  const store = createStore(join(dir, "tasks.json"));
  const server = createApp(store).listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    await run(base, store);
  } finally {
    server.close();
  }
}

test("GET /api/health returns ok", async () => {
  await withApp(async (base) => {
    const res = await fetch(`${base}/api/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: "ok" });
  });
});

test("POST /api/tasks creates a task", async () => {
  await withApp(async (base) => {
    const res = await fetch(`${base}/api/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "write the report" }),
    });
    assert.equal(res.status, 201);
    const task = await res.json();
    assert.equal(task.title, "write the report");
    assert.equal(task.done, false);

    const list = await (await fetch(`${base}/api/tasks`)).json();
    assert.equal(list.length, 1);
  });
});

test("POST /api/tasks rejects a missing title", async () => {
  await withApp(async (base) => {
    const res = await fetch(`${base}/api/tasks`, { method: "POST", body: "{}" });
    assert.equal(res.status, 400);
  });
});

test("POST /api/tasks/:id/complete marks the task done", async () => {
  await withApp(async (base, store) => {
    const task = store.add("review the PR");
    const res = await fetch(`${base}/api/tasks/${task.id}/complete`, { method: "POST" });
    assert.equal(res.status, 200);
    assert.equal((await res.json()).done, true);
  });
});

test("store.due returns only overdue, open, not-yet-reminded tasks", async () => {
  await withApp(async (_base, store) => {
    const past = store.add("overdue", "2020-01-01T00:00:00Z");
    store.add("future", "2999-01-01T00:00:00Z");
    const done = store.add("done already", "2020-01-01T00:00:00Z");
    store.complete(done.id);

    assert.deepEqual(store.due().map((t) => t.id), [past.id]);
    store.markReminded([past.id]);
    assert.deepEqual(store.due(), []);
  });
});
