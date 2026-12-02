import { ListNav } from './ListNav.jsx';
import { AddListForm } from './AddListForm.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';
import { UndoRedoControls } from '../features/history/UndoRedoControls.jsx';

export function Sidebar() {
  return (
    <aside className="sidebar">
      <h1 className="sidebar__title">Task Manager</h1>
      <AddListForm />
      <ListNav />
      <UndoRedoControls />
      <ThemeToggle />
    </aside>
  );
}
