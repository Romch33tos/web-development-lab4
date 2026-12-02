import { Outlet } from 'react-router';
import { Sidebar } from './Sidebar.jsx';
import { Notifications } from '../features/notifications/Notifications.jsx';
import { useUndoHotkeys } from '../features/history/useUndoHotkeys.js';

export function RootLayout() {
  useUndoHotkeys();

  return (
    <div className="app">
      <Sidebar />
      <main className="app__main">
        <Outlet />
      </main>
      <Notifications />
    </div>
  );
}
