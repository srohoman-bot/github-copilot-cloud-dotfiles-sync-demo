import { createStore } from "../api/store.js";

const store = createStore(process.env.DATA_FILE ?? "data/tasks.json");
const intervalMs = Number(process.env.INTERVAL_MS ?? 60_000);

// 期限を過ぎたタスクを見つけて、リマインドを（ログに）出す。
export function remindOnce() {
  const due = store.due();
  for (const task of due) {
    console.log(`[reminder] "${task.title}" is overdue (due ${task.due})`);
  }
  store.markReminded(due.map((t) => t.id));
  return due.length;
}

if (process.argv.includes("--once")) {
  remindOnce();
} else {
  console.log(`worker started (every ${intervalMs} ms)`);
  setInterval(remindOnce, intervalMs);
}
