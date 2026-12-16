import { createApiClient } from "./api-client.js";
import { validateTaskDraft } from "./form-validation.js";
import { loadTasks, saveTasks, STORAGE_KEY } from "./storage.js";
import { createTaskApi } from "./task-api.js";

const INITIAL_DEMO_TASKS = [
  { id: 1, title: "Изучить функции", completed: true, priority: "medium" },
  { id: 4, title: "Подготовить модель задач", completed: false, priority: "high" },
  { id: 7, title: "Проверить методы массивов", completed: false, priority: "low" },
  { id: 10, title: "Оформить README", completed: true, priority: "medium" },
];

const client = createApiClient({ baseUrl: "http://127.0.0.1:5505/api" });
const api = createTaskApi(client);

let localTasks = loadTasks(window.localStorage, STORAGE_KEY, INITIAL_DEMO_TASKS).tasks;
let apiTasks = [];
let currentFilters = { completed: false };
let activeLoadController = null;

const statusBanner = document.getElementById("status-banner");
const apiListEl = document.getElementById("api-task-list");
const apiCountEl = document.getElementById("api-count");
const localListEl = document.getElementById("local-task-list");

function setBanner(text, isError = false) {
  statusBanner.textContent = text;
  statusBanner.style.color = isError ? "#b91c1c" : "#15803d";
}

function renderLocalTasks() {
  localListEl.innerHTML = "";
  for (const task of localTasks) {
    const li = document.createElement("li");
    li.className = "card";
    li.innerHTML = `<strong>${task.title}</strong> (id: ${task.id}, priority: ${task.priority}, ${task.completed ? "Выполнена" : "В работе"})`;
    localListEl.appendChild(li);
  }
}

function renderApiTasks() {
  apiListEl.innerHTML = "";
  apiCountEl.textContent = `Найдено: ${apiTasks.length}`;
  for (const task of apiTasks) {
    const li = document.createElement("li");
    li.className = "card";
    const btn = document.createElement("button");
    btn.textContent = task.completed ? "Вернуть в работу" : "Выполнить";
    btn.addEventListener("click", () => toggleTask(task.id));
    li.innerHTML = `<div><strong>${task.title}</strong> (id: ${task.id}, priority: ${task.priority})</div>`;
    li.appendChild(btn);
    apiListEl.appendChild(li);
  }
}

async function loadCurrentTasks() {
  if (activeLoadController) activeLoadController.abort();
  const load = new AbortController();
  activeLoadController = load;

  try {
    const { tasks } = await api.getTasks(currentFilters, { signal: load.signal });
    apiTasks = tasks;
    renderApiTasks();
  } catch (err) {
    if (err.kind !== "abort") {
      setBanner(err.message, true);
    }
  }
}

async function mutate(action, successMessage) {
  try {
    await action();
    setBanner(successMessage, false);
    await loadCurrentTasks();
  } catch (err) {
    setBanner(err.message, true);
  }
}

async function toggleTask(id) {
  const task = apiTasks.find((item) => item.id === id);
  if (task) {
    await mutate(() => api.setTaskCompleted(id, !task.completed), "Статус задачи изменён.");
  }
}

document.getElementById("reset-local-btn").addEventListener("click", () => {
  localTasks = [...INITIAL_DEMO_TASKS];
  saveTasks(window.localStorage, STORAGE_KEY, localTasks);
  renderLocalTasks();
  setBanner("Локальный набор сброшен.");
});

document.getElementById("add-task-20-btn").addEventListener("click", () => {
  const check = validateTaskDraft({ id: 20, title: "  Изучить localStorage  ", priority: "high" }, localTasks);
  if (!check.ok) {
    setBanner(check.errors.title, true);
    return;
  }
  localTasks = [...localTasks.filter((t) => t.id !== 20), { ...check.value, id: 20 }];
  saveTasks(window.localStorage, STORAGE_KEY, localTasks);
  renderLocalTasks();
  setBanner("Задача id=20 сохранена в localStorage.");
});

document.getElementById("reset-api-btn").addEventListener("click", async () => {
  await mutate(() => client.requestJson("/reset", { method: "POST" }), "Данные сервера сброшены.");
});

document.getElementById("filter-open-btn").addEventListener("click", async () => {
  currentFilters = { completed: false };
  await loadCurrentTasks();
});

document.getElementById("filter-all-btn").addEventListener("click", async () => {
  currentFilters = {};
  await loadCurrentTasks();
});

renderLocalTasks();
loadCurrentTasks();
