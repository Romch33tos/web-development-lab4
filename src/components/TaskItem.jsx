import { Link } from 'react-router';
import { useDispatch } from 'react-redux';
import { useUpdateTaskMutation, useDeleteTaskMutation } from '../api/api.js';
import { perform } from '../features/history/commands.js';
import { notifyAdded } from '../features/notifications/uiSlice.js';
import { undo } from '../features/history/commands.js';

export function TaskItem({ task }) {
  const dispatch = useDispatch();
  const [updateTask] = useUpdateTaskMutation();
  const [deleteTask] = useDeleteTaskMutation();

  const handleToggle = async () => {
    try {
      await updateTask({ ...task, completed: !task.completed }).unwrap();
    } catch {
      /* ошибка уже показана в уведомлении */
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTask({ id: task.id, listId: task.listId }).unwrap();
      dispatch(
        notifyAdded({
          kind: 'info',
          message: `Задача «${task.title}» удалена`,
          action: { label: 'Отменить', type: 'undo' },
        })
      );
    } catch {
      /* ошибка уже показана в уведомлении */
    }
  };

  return (
    <li className={`task-item${task.completed ? ' task-item--done' : ''}`}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={handleToggle}
        aria-label={`Отметить задачу «${task.title}»`}
      />
      <Link to={`tasks/${task.id}`} className="task-item__title">
        {task.title}
      </Link>
      <button
        type="button"
        className="task-item__delete"
        onClick={handleDelete}
        aria-label={`Удалить задачу «${task.title}»`}
      >
        ×
      </button>
    </li>
  );
}
