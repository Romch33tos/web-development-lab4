import { useMemo, useState } from 'react';
import { Link, Outlet, useParams, useSearchParams } from 'react-router';
import { useDebounce } from '../hooks/useDebounce.js';
import { useGetListsQuery, useGetTasksQuery } from '../api/api.js';
import { AddTaskForm } from '../components/AddTaskForm.jsx';
import { TaskFilters } from '../components/TaskFilters.jsx';
import { TaskSearch } from '../components/TaskSearch.jsx';
import { TaskList } from '../components/TaskList.jsx';
import { ListHeader } from '../components/ListHeader.jsx';

const FILTERS = {
  all: () => true,
  active: (t) => !t.completed,
  done: (t) => t.completed,
};

export function ListPage() {
  const { listId } = useParams();
  const [searchParams] = useSearchParams();
  const filter = searchParams.get('filter') || 'all';
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);

  const listsQuery = useGetListsQuery();
  const tasksQuery = useGetTasksQuery(listId, {
    refetchOnMountOrArgChange: true,
  });

  const list = useMemo(
    () => listsQuery.data?.find((l) => l.id === listId),
    [listsQuery.data, listId]
  );

  const allTasks = tasksQuery.data ?? [];

  const visibleTasks = useMemo(() => {
    const filterFn = FILTERS[filter] ?? FILTERS.all;
    const needle = debouncedQuery.trim().toLowerCase();
    return allTasks
      .filter(filterFn)
      .filter((t) => t.title.toLowerCase().includes(needle));
  }, [allTasks, filter, debouncedQuery]);

  if (listsQuery.isLoading || tasksQuery.isLoading) {
    return (
      <section className="list-page">
        <p>Загрузка…</p>
      </section>
    );
  }

  if (tasksQuery.isError) {
    return (
      <section className="list-page">
        <h2>Не удалось загрузить задачи</h2>
        <button
          type="button"
          className="alert__btn"
          onClick={() => tasksQuery.refetch()}
        >
          Повторить
        </button>
      </section>
    );
  }

  if (!list) {
    return (
      <section className="not-found">
        <h2>List not found</h2>
        <p>It might have been deleted.</p>
        <Link to="/">Go to Home Page</Link>
      </section>
    );
  }

  const isEmptyList = allTasks.length === 0;
  const isSearchEmpty =
    !isEmptyList && visibleTasks.length === 0 && debouncedQuery.trim() !== '';

  return (
    <section className="list-page">
      {tasksQuery.isFetching && (
        <span className="list-page__fetching" aria-hidden="true" />
      )}
      <ListHeader list={list} />
      <AddTaskForm listId={listId} />
      <div className="list-toolbar">
        <TaskFilters />
        <TaskSearch
          value={query}
          onChange={setQuery}
          resultCount={visibleTasks.length}
        />
      </div>

      {isEmptyList && (
        <div className="empty">
          <span className="empty__line"></span>
          <p className="empty__text">No tasks</p>
          <span className="empty__line"></span>
        </div>
      )}

      {isSearchEmpty && (
        <div className="search-empty">
          <p>No tasks found for "{debouncedQuery}".</p>
          <button type="button" onClick={() => setQuery('')}>
            Clear search
          </button>
        </div>
      )}

      {!isEmptyList && !isSearchEmpty && <TaskList tasks={visibleTasks} />}

      <Outlet />
    </section>
  );
}
