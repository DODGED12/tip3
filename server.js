import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const INITIAL_TASKS = [
  { id: 1, title: "Изучить функции", completed: true, priority: "medium" },
  { id: 4, title: "Подготовить модель задач", completed: false, priority: "high" },
  { id: 7, title: "Проверить методы массивов", completed: false, priority: "low" },
  { id: 10, title: "Оформить README", completed: true, priority: "medium" },
  { id: 13, title: "Настроить HTTP-клиент", completed: false, priority: "high" },
  { id: 18, title: "Добавить фильтрацию списка", completed: false, priority: "medium" },
  { id: 24, title: "Обработать сетевые ошибки", completed: false, priority: "low" },
  { id: 34, title: "Проверить PATCH-запросы", completed: false, priority: "high" },
];

let tasks = INITIAL_TASKS.map((t) => ({ ...t }));

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(data));
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
};

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  const url = new URL(req.url, "http://127.0.0.1:5505");

  if (url.pathname === "/api/reset" && req.method === "POST") {
    tasks = INITIAL_TASKS.map((t) => ({ ...t }));
    sendJson(res, 200, { ok: true });
    return;
  }

  if (url.pathname === "/api/tasks" && req.method === "GET") {
    let result = [...tasks];
    const completedParam = url.searchParams.get("completed");
    const priorityParam = url.searchParams.get("priority");

    if (completedParam === "true" || completedParam === "false") {
      const target = completedParam === "true";
      result = result.filter((t) => t.completed === target);
    }
    if (priorityParam) {
      result = result.filter((t) => t.priority === priorityParam);
    }

    sendJson(res, 200, {
      data: result,
      meta: { total: result.length },
    });
    return;
  }

  const taskMatch = url.pathname.match(/^\/api\/tasks\/([^/]+)$/);
  if (taskMatch) {
    const id = Number(taskMatch[1]);
    const index = tasks.findIndex((t) => t.id === id);

    if (index === -1) {
      sendJson(res, 404, {
        error: { code: "NOT_FOUND", message: `Задача ${id} не найдена.` },
      });
      return;
    }

    if (req.method === "GET") {
      sendJson(res, 200, { data: tasks[index] });
      return;
    }

    if (req.method === "PATCH") {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      const changes = raw ? JSON.parse(raw) : {};
      tasks[index] = { ...tasks[index], ...changes };
      sendJson(res, 200, { data: tasks[index] });
      return;
    }
  }

  // Раздача статики (index.html и src/*.js)
  const filePath = path.join(rootDir, url.pathname === "/" ? "index.html" : url.pathname);
  if (filePath.startsWith(rootDir) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "text/plain; charset=utf-8" });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not Found");
});

server.listen(5505, "127.0.0.1", () => {
  console.log("API и приложение КР2 запущены: http://127.0.0.1:5505");
});
