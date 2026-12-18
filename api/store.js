import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";

// タスクを JSON ファイルに保存する小さなストア。api と worker が同じファイルを読み書きする。
export function createStore(file) {
  function load() {
    if (!existsSync(file)) return [];
    return JSON.parse(readFileSync(file, "utf8"));
  }

  function save(tasks) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(tasks, null, 2));
  }

  return {
    list() {
      return load();
    },

    add(title, due = null) {
      const task = {
        id: randomUUID(),
        title,
        due,
        done: false,
        reminded: false,
        createdAt: new Date().toISOString(),
      };
      save([...load(), task]);
      return task;
    },

    complete(id) {
      const tasks = load();
      const task = tasks.find((t) => t.id === id);
      if (!task) return null;
      task.done = true;
      save(tasks);
      return task;
    },

    // 期限を過ぎていて、まだリマインドしていない未完了のタスク
    due(now = new Date()) {
      return load().filter((t) => !t.done && !t.reminded && t.due && new Date(t.due) <= now);
    },

    markReminded(ids) {
      const tasks = load();
      for (const t of tasks) if (ids.includes(t.id)) t.reminded = true;
      save(tasks);
    },
  };
}
