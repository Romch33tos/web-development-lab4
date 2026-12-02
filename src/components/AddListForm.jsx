import { useState } from 'react';
import { useAddListMutation } from '../api/api.js';

export function AddListForm() {
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [addList, { isLoading }] = useAddListMutation();

  async function handleSubmit(event) {
    event.preventDefault();
    const value = title.trim();
    if (!value) {
      setError('Введите название списка');
      return;
    }

    try {
      await addList({
        id: crypto.randomUUID(),
        title: value,
        createdAt: new Date().toISOString(),
      }).unwrap();
      setTitle('');
      setError('');
    } catch {
      setError('Не удалось создать список');
    }
  }

  return (
    <form className="add-list-form" onSubmit={handleSubmit} noValidate>
      <label className="visually-hidden" htmlFor="new-list-title">
        Название списка
      </label>
      <input
        id="new-list-title"
        className="add-list-form__input"
        type="text"
        value={title}
        maxLength={100}
        placeholder="Новый список..."
        onChange={(e) => {
          setTitle(e.target.value);
          if (error) setError('');
        }}
      />
      <button
        type="submit"
        className="add-list-form__button"
        disabled={isLoading}
        aria-label="Добавить список"
      >
        +
      </button>
      <p className="add-list-form__error" aria-live="polite">
        {error}
      </p>
    </form>
  );
}
