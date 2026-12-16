function normalizeFilters(filters = {}) {
  const query = {};
  if (typeof filters.completed === "boolean") {
    query.completed = filters.completed;
  }
  if (typeof filters.priority === "string" && filters.priority !== "all") {
    query.priority = filters.priority;
  }
  return query;
}

function isTask(item) {
  return item !== null && typeof item === "object" && "id" in item && typeof item.title === "string";
}

function collection(payload, guard) {
  const list = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : [];
  return list.filter(guard);
}

function receivedTask(payload) {
  return payload?.data ?? payload;
}

function taskPath(id) {
  return `/tasks/${encodeURIComponent(id)}`;
}

export function createTaskApi(client) {
  async function getTasks(filters = {}, { signal } = {}) {
    const query = normalizeFilters(filters);
    const payload = await client.requestJson("/tasks", signal ? { query, signal } : { query });
    return { tasks: collection(payload, isTask), meta: payload.meta ?? { total: 0 } };
  }

  async function getTaskById(id, { signal } = {}) {
    const payload = await client.requestJson(taskPath(id), signal ? { signal } : {});
    return receivedTask(payload);
  }

  async function updateTask(id, changes, { signal } = {}) {
    const task = receivedTask(
      await client.requestJson(taskPath(id), {
        method: "PATCH",
        body: changes,
        signal,
      }),
    );
    return task;
  }

  async function setTaskCompleted(id, completed, options = {}) {
    return updateTask(id, { completed }, options);
  }

  return {
    getTasks,
    getTaskById,
    updateTask,
    setTaskCompleted,
  };
}
