import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  useRenameListMutation,
  useDeleteListMutation,
} from '../api/api.js';
import { ConfirmDialog } from './ConfirmDialog.jsx';
import { usePageFocus } from '../hooks/usePageFocus.js';

export function ListHeader({ list }) {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(list.title);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const headingRef = usePageFocus();
  const [renameList] = useRenameListMutation();
  const [deleteList, { isLoading: isDeleting }] = useDeleteListMutation();

  async function handleRename(event) {
    event.preventDefault();
    const value = title.trim();
    if (!value || value === list.title) {
      setIsEditing(false);
      return;
    }
    try {
      await renameList({ id: list.id, title: value }).unwrap();
      setIsEditing(false);
    } catch {
      setTitle(list.title);
    }
  }

  async function handleRemove() {
    try {
      await deleteList({ id: list.id }).unwrap();
      setIsConfirmOpen(false);
      navigate('/');
    } catch {
      setIsConfirmOpen(false);
    }
  }

  if (isEditing) {
    return (
      <form className="list-header" onSubmit={handleRename}>
        <label className="visually-hidden" htmlFor="list-title-input">
          List title
        </label>
        <input
          id="list-title-input"
          className="add-list-form__input"
          type="text"
          value={title}
          maxLength={100}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />
        <button type="submit" className="alert__btn alert__btn--accent">
          Save
        </button>
        <button
          type="button"
          className="alert__btn"
          onClick={() => {
            setTitle(list.title);
            setIsEditing(false);
          }}
        >
          Cancel
        </button>
      </form>
    );
  }

  return (
    <>
      <header className="list-header">
        <h2 className="list-header__title" tabIndex={-1} ref={headingRef}>
          {list.title}
        </h2>
        <div className="list-header__actions">
          <button
            type="button"
            className="alert__btn"
            onClick={() => setIsEditing(true)}
          >
            Rename
          </button>
          <button
            type="button"
            className="alert__btn"
            onClick={() => setIsConfirmOpen(true)}
            disabled={isDeleting}
          >
            Delete
          </button>
        </div>
      </header>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        title={`Delete list "${list.title}" and all its tasks?`}
        onConfirm={handleRemove}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  );
}
