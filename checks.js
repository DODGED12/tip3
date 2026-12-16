import { validateTaskDraft } from "./form-validation.js";
import { createApiClient } from "./api-client.js";
import { createTaskApi } from "./task-api.js";

console.log("=== Задание 1. Проверка названия задачи ===");
const tasks = [];
const draft = { id: "20", priority: "high" };
const first = validateTaskDraft({ ...draft, title: "  Изучить localStorage  " }, tasks);
const second = validateTaskDraft({ ...draft, title: "   " }, tasks);
console.log("Название с пробелами:", JSON.stringify({ ok: first.ok, title: first.value.title }));
console.log("Только пробелы:", JSON.stringify(second));

console.log("\n=== Задание 3. Получение задач с сервера ===");
const client = createApiClient({ baseUrl: "http://127.0.0.1:5505/api" });
const api = createTaskApi(client);

const { tasks: filtered, meta } = await api.getTasks({ completed: false, priority: "high" });
console.log("id:", JSON.stringify(filtered.map((task) => task.id)));
console.log("meta.total:", meta.total);

console.log("\n=== Задание 4. Обработка HTTP-ошибки ===");
try {
  await api.getTaskById(999);
} catch (error) {
  console.log("kind:", error.kind);
  console.log("status:", error.status);
}
