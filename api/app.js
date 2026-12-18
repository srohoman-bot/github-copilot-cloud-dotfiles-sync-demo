import { createServer } from "node:http";

function send(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : {};
}

// store を受け取って HTTP サーバーを返す。テストからも同じ形で作れる。
export function createApp(store) {
  return createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const path = url.pathname;

    try {
      if (req.method === "GET" && path === "/api/health") {
        return send(res, 200, { status: "ok" });
      }

      if (req.method === "GET" && path === "/api/tasks") {
        return send(res, 200, store.list());
      }

      if (req.method === "POST" && path === "/api/tasks") {
        const { title, due } = await readJson(req);
        if (!title || typeof title !== "string") {
          return send(res, 400, { error: "title is required" });
        }
        return send(res, 201, store.add(title, due ?? null));
      }

      const complete = path.match(/^\/api\/tasks\/([^/]+)\/complete$/);
      if (req.method === "POST" && complete) {
        const task = store.complete(complete[1]);
        return task ? send(res, 200, task) : send(res, 404, { error: "not found" });
      }

      return send(res, 404, { error: "not found" });
    } catch (err) {
      return send(res, 500, { error: String(err.message ?? err) });
    }
  });
}
