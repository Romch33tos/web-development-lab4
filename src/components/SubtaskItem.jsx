import { useUpdateTaskMutation } from '../api/apiSlice.js';

export function SubtaskItem({ task, subtask }) {
  const [updateTask] = useUpdateTaskMutation();

  function handleToggle() {
    const nextSubtasks = task.subtasks.map((s) =>
      s.id === subtask.id ? { ...s, done: !s.done } : s
    );
    updateTask({
      id: task.id,
      listId: task.listId,
      changes: { subtasks: nextSubtasks },
    });
  }

  function handleRemove() {
    const nextSubtasks = task.subtasks.filter((s) => s.id !== subtask.id);
    updateTask({
      id: task.id,
      listId: task.listId,
      changes: { subtasks: nextSubtasks },
    });
  }

  return (
    <li className="subtask-item">
      <input
        type="checkbox"
        checked={subtask.done}
        onChange={handleToggle}
        aria-label={`Отметить подзадачу «${subtask.title}»`}
      />
      <span className={subtask.done ? 'subtask-title subtask-title--done' : 'subtask-title'}>
        {subtask.title}
      </span>
      <button
        type="button"
        onClick={handleRemove}
        aria-label={`Удалить подзадачу «${subtask.title}»`}
      >
        ✕
      </button>
    </li>
  );
}
