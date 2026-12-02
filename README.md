# Менеджер задач на React + Redux Toolkit + RTK Query

Учебный проект по изучению React, React Router, Redux Toolkit и RTK Query.
Функциональный таск-менеджер с поддержкой нескольких списков, подзадач,
фильтрации, поиска, тёмной/светлой темы, оптимистичных обновлений,
истории команд (undo/redo) и учебного REST-сервера (`json-server`).

## Ресурсы проекта

- Макет: Figma (Community)
- Декомпозиция задач: `docs/decomposition.md`
- Сценарии ручной проверки: `docs/test-cases.md`
- Карта REST-эндпоинтов: `docs/api-map.md`
- Устройство Redux-хранилища: `docs/store.md`
- Журнал отладки: `docs/debug-report.md`

## Запуск проекта

```bash
# Установка зависимостей
npm install

# Подготовка базы данных (копирование db.seed.json -> db.json)
npm run db:reset

# Терминал 1: учебный REST-сервер json-server (порт 3001)
npm run server

# Терминал 2: Vite dev-сервер
npm run dev
