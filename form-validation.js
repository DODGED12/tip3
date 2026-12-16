export function validateTaskDraft(draft, tasks = []) {
  const errors = {};

  const title = typeof draft?.title === "string" ? draft.title.trim() : "";
  if (title.length < 1 || title.length > 100) {
    errors.title = "Введите название длиной от 1 до 100 символов.";
  }

  const validPriorities = ["low", "medium", "high"];
  const priority = draft?.priority ?? "medium";
  if (!validPriorities.includes(priority)) {
    errors.priority = "Некорректный приоритет.";
  }

  const ok = Object.keys(errors).length === 0;
  return {
    ok,
    errors,
    value: ok
      ? {
          id: draft?.id ?? String(Date.now()),
          title,
          priority,
          completed: Boolean(draft?.completed),
        }
      : null,
  };
}
