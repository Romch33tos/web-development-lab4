import { createBrowserRouter } from 'react-router';
import { RootLayout } from './components/RootLayout.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { ListPage } from './pages/ListPage.jsx';
import { TaskCard } from './components/TaskCard.jsx';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'lists/:listId',
        element: <ListPage />,
        children: [{ path: 'tasks/:taskId', element: <TaskCard /> }],
      },
    ],
  },
]);
