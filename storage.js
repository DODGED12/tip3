export const STORAGE_KEY = "tip-js-practice-04:demo";
export const STORAGE_VERSION = 1;

function isValidTask(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    (typeof item.id === "number" || typeof item.id === "string") &&
    typeof item.title === "string" &&
    typeof item.completed === "boolean" &&
    typeof item.priority === "string"
  );
}

export function isValidTaskList(list) {
  return Array.isArray(list) && list.every(isValidTask);
}

export function copyTasks(tasks) {
  return tasks.map((task) => ({ ...task }));
}

export function saveTasks(storage, key, tasks) {
  if (!isValidTaskList(tasks)) {
    throw new Error("Некорректный список задач для сохранения.");
  }
  storage.setItem(key, JSON.stringify({ version: STORAGE_VERSION, tasks }));
  return { ok: true };
}

export function loadTasks(storage, key, fallbackTasks = []) {
  try {
    const raw = storage.getItem(key);
    if (raw === null) {
      return { ok: true, source: "initial", tasks: copyTasks(fallbackTasks) };
    }
    const value = JSON.parse(raw);
    if (value?.version !== STORAGE_VERSION || !isValidTaskList(value.tasks)) {
      throw new Error("Неверная версия или схема данных.");
    }
    return { ok: true, source: "storage", tasks: copyTasks(value.tasks) };
  } catch (error) {
    return {
      ok: false,
      source: "fallback",
      tasks: copyTasks(fallbackTasks),
      error,
    };
  }
}
