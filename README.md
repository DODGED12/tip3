# Контрольная работа № 2 (Бухарев Е. А., ЭФБО-12-25)

Готовый проект для открытия в VS Code и демонстрации всех 5 заданий КР № 2.

## Структура проекта
- `src/form-validation.js` — нормализация и валидация названия задачи (`validateTaskDraft`)
- `src/storage.js` — работа с `localStorage` (`saveTasks`, `loadTasks`, ключ `tip-js-practice-04:demo`, версия `1`)
- `src/api-client.js` — HTTP-клиент `createApiClient` и обработка ошибок `ApiError` (`!response.ok`)
- `src/task-api.js` — API-методы задач (`getTasks`, `getTaskById`, `updateTask`, `setTaskCompleted`)
- `src/main.js` — логика приложения (`toggleTask`, `mutate`, `loadCurrentTasks`, работа с хранилищем)
- `src/checks.js` — готовые проверочные вызовы для Заданий 1, 3 и 4
- `server/server.js` — локальный REST API сервер на порту `5505` (без внешних зависимостей)
- `index.html` — простой интерфейс для демонстрации Заданий 2 и 5 в браузере (включая DevTools Application и Network)

## Как запустить в VS Code
1. Откройте папку `kr2-project` в VS Code (`File -> Open Folder`).
2. Откройте встроенный терминал (`Ctrl + ~`) и запустите сервер:
   ```bash
   npm start
   ```
3. Откройте в браузере `http://127.0.0.1:5505` — откроется интерфейс с задачами (для проверки `localStorage` в Задании 2 и `PATCH`/`GET` в Задании 5).
4. Для запуска консольных проверок Заданий 1, 3 и 4 выполните во втором терминале:
   ```bash
   npm run test:checks
   ```
