# Схема хранилища Redux

```text
store
├── api                         // RTK Query (createApi)
│   ├── queries                 // кеш запросов: getLists, getTasks(listId)
│   ├── mutations               // состояние мутаций
│   └── provided/invalidated tags
├── history                     // срез features/history
│   ├── past: Command[]         // выполненные
│   ├── future: Command[]       // отменённые
│   └── isPending: boolean      // блокировка кнопок во время запроса
└── ui                          // срез features/notifications
    └── notifications: Notification[]
```

## Command (история отмены) — сериализуемый объект

```js
{
  id: 'cmd-uuid',
  label: 'Удаление задачи «Купить билеты»',
  do:   { endpoint: 'deleteTask', arg: { id, listId } },
  undo: { endpoint: 'addTask',    arg: { ...task } },
}
```
