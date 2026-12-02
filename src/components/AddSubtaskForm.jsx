import { useState } from 'react';
import { useUpdateTaskMutation } from '../api/api.js';

export function AddSubtaskForm({ task }) {
  const [title, setTitle] = useState('');
  const [updateTask] = useUpdateTaskMutation();

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    const newSubtask = {
      id: crypto.randomUUID(),
      title: trimmed,
      completed: false,
    };
    const subtasks = [...task.subtasks, newSubtask];

    try {
      await updateTask({ ...task, subtasks }).unwrap();
      setTitle('');
    } catch {
      /* ошибка уже показана в уведомлении */
    }
  }

  return (
    <form className="add-subtask-form" onSubmit={handleSubmit}>
      <label className="visually-hidden" htmlFor="new-subtask">
        New subtask
      </label>
      <input
        id="new-subtask"
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="New subtask..."
        maxLength={100}
      />
      <button type="submit" className="alert__btn">
        Add
      </button>
    </form>
  );
}
