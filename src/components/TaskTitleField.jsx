import { useState } from 'react';
import { useUpdateTaskMutation } from '../api/api.js';

export function TaskTitleField({ task }) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(task.title);
  const [updateTask] = useUpdateTaskMutation();

  async function save() {
    const trimmed = value.trim();
    if (!trimmed) {
      setValue(task.title);
      setIsEditing(false);
      return;
    }
    if (trimmed === task.title) {
      setIsEditing(false);
      return;
    }
    setIsEditing(false);
    try {
      await updateTask({ ...task, title: trimmed }).unwrap();
    } catch {
      setValue(task.title);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      save();
    }
    if (e.key === 'Escape') {
      setValue(task.title);
      setIsEditing(false);
    }
  }

  if (isEditing) {
    return (
      <div className="task-card__title-field">
        <label className="visually-hidden" htmlFor="task-title-input">
          Название задачи
        </label>
        <input
          id="task-title-input"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={save}
          onKeyDown={handleKeyDown}
          maxLength={100}
          autoFocus
        />
      </div>
    );
  }

  return (
    <h2
      className="task-card__title"
      tabIndex={0}
      onClick={() => {
        setValue(task.title);
        setIsEditing(true);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          setValue(task.title);
          setIsEditing(true);
        }
      }}
    >
      {task.title}
    </h2>
  );
}
