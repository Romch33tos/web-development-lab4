# API и Redux-хранилище

## Карта API

Базовый URL берётся из `import.meta.env.VITE_API_URL` (по умолчанию `http://localhost:3001`).

### Ресурсы

#### `lists`

```json
{
  "id": "uuid",
  "title": "string",
  "createdAt": "ISO-string"
}
```

#### `tasks`

```json
{
  "id": "uuid",
  "listId": "uuid",
  "title": "string",
  "body": "string",
  "completed": false,
  "createdAt": "ISO-string",
  "subtasks": [
    { "id": "uuid", "title": "string", "completed": false }
  ]
}
```

### Соответствие эндпоинтов RTK Query и REST

| RTK Query endpoint | Метод  | URL                                   | Назначение                                                        |
|--------------------|--------|---------------------------------------|-------------------------------------------------------------------|
| `getLists`         | GET    | `/lists?_embed=tasks`                 | Списки со встроенными задачами (для сайдбара и счётчиков)         |
| `getTasks`         | GET    | `/tasks?listId={listId}&_sort=createdAt` | Задачи выбранного списка                                       |
| `addList`          | POST   | `/lists`                              | Создание списка (`id` — `crypto.randomUUID()` на клиенте)         |
| `renameList`       | PATCH  | `/lists/{id}`                         | Переименование списка                                             |
| `deleteList`       | DELETE | `/tasks?listId={id}` + `/lists/{id}`  | Каскадное удаление (пессимистично)                                |
| `addTask`          | POST   | `/tasks`                              | Создание задачи (`id` — `crypto.randomUUID()` на клиенте)         |
| `updateTask`       | PUT    | `/tasks/{id}`                         | Полное обновление задачи, включая `subtasks`                      |
| `deleteTask`       | DELETE | `/tasks/{id}`                         | Удаление задачи                                                   |

### Теги кэша

| Тег      | Где выдаётся                          | Что инвалидирует                                          |
|----------|---------------------------------------|-----------------------------------------------------------|
| `List`   | `getLists` (по одному на список + `id: 'LIST'`) | `addList`, `renameList`, `deleteList`            |
| `Task`   | `getTasks` (`{ type: 'Task', id: listId }`)     | `addTask`, `updateTask`, `deleteTask`, `deleteList` |
| `COUNTS` | `getLists`                            | любая мутация, влияющая на счётчики                       |

### Уведомления об ошибках

Любая ошибка мутации попадает в `catch` внутри `onQueryStarted`, где вызывается `notifyError(...)`. Для `addTask` дополнительно передаётся действие:

```js
{ label: 'Повторить', type: 'retry/addTask', payload }
```

---

## Устройство Redux-хранилища

### `src/app/store.js`

`configureStore` + `setupListeners(store.dispatch)` — включает `refetchOnFocus` / `refetchOnReconnect` в RTK Query.

### Корневые reducer'ы

| Ключ                | Слайс             | Назначение                                       |
|---------------------|-------------------|--------------------------------------------------|
| `[api.reducerPath]` | `src/api/api.js`  | Кэш RTK Query                                    |
| `notifications`     | `uiSlice`         | Тосты/уведомления (`role="status"`, `aria-live`) |
| `history`           | `historySlice`    | Стек undo/redo (`past`, `future`, `pending`)     |

### `src/api/api.js`

```js
createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl })
})
```

Теги: `List`, `Task`, `COUNTS`.

Провайдеры тегов:

- `getLists` → `[List, COUNTS]`
- `getTasks` → `[{ type: 'Task', id: listId }]`

Инвалидации — точечные (`{ type: 'Task', id: listId }`), чтобы не перезагружать чужие списки.

### Оптимистичные обновления

- `addTask`, `updateTask`, `deleteTask`, `renameList` — `onQueryStarted` с `api.util.updateQueryData`, откат через `patch.undo()`, `catch` → `notifyError`.
- `deleteList` — пессимистично (сначала сервер, потом кэш), так как каскадное удаление задач.

### Слайс `uiSlice`

```js
{
  items: [
    {
      id: string,
      kind: 'success' | 'error' | 'info',
      message: string,
      action?: { label: string, type: string, payload?: unknown },
      sticky?: boolean
    }
  ]
}
```

Уведомление не исчезает, пока фокус или курсор внутри него. Лимит — 5 одновременно.

### Слайс `historySlice`

```js
{
  past: Step[],
  future: Step[],
  pending: boolean
}
```

```js
Step = { endpoint, arg, inverseEndpoint, inverseArg, label }
```

- `past.length` ограничен `50` (`HISTORY_LIMIT`).
- `pending === true` блокирует undo/redo и горячие клавиши.
- `historyStepPushed` очищает `future` (новая ветка истории).

### Хуки и селекторы

- `useUndoHotkeys()` — вешается на `window` в `RootLayout`, слушает `Ctrl+Z` / `Ctrl+Shift+Z` / `Ctrl+Y` по `event.code`, игнорирует `INPUT`, `TEXTAREA`, `SELECT`, `isContentEditable`.
- `selectCanUndo`, `selectCanRedo`, `selectHistoryPending` — для кнопок `UndoRedoControls`.
