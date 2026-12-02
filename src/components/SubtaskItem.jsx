export function SubtaskItem({ subtask, onToggle, onRemove }) {
  return (
    <li className="subtask-item">
      <input
        type="checkbox"
        checked={subtask.completed}
        onChange={() => onToggle(subtask.id)}
        aria-label={`Отметить подзадачу «${subtask.title}»`}
      />
      <span
        className={`subtask-title${subtask.completed ? ' subtask-title--done' : ''}`}
      >
        {subtask.title}
      </span>
      <button
        type="button"
        onClick={() => onRemove(subtask.id)}
        aria-label={`Удалить подзадачу «${subtask.title}»`}
      >
        ×
      </button>
    </li>
  );
}
