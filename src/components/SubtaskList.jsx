import { SubtaskItem } from './SubtaskItem.jsx';
import { useUpdateTaskMutation } from '../api/api.js';

export function SubtaskList({ task }) {
  const [updateTask] = useUpdateTaskMutation();

  if (task.subtasks.length === 0) return null;

  const handleToggle = async (subtaskId) => {
    const subtasks = task.subtasks.map((s) =>
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    try {
      await updateTask({ ...task, subtasks }).unwrap();
    } catch {
      /* ошибка уже показана в уведомлении */
    }
  };

  const handleRemove = async (subtaskId) => {
    const subtasks = task.subtasks.filter((s) => s.id !== subtaskId);
    try {
      await updateTask({ ...task, subtasks }).unwrap();
    } catch {
      /* ошибка уже показана в уведомлении */
    }
  };

  return (
    <ul className="subtask-list">
      {task.subtasks.map((subtask) => (
        <SubtaskItem
          key={subtask.id}
          subtask={subtask}
          onToggle={handleToggle}
          onRemove={handleRemove}
        />
      ))}
    </ul>
  );
}
