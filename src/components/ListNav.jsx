import { NavLink } from 'react-router';
import { useGetListsQuery } from '../api/api.js';

export function ListNav() {
  const { data: lists = [], isLoading, isFetching, isError, refetch } =
    useGetListsQuery(undefined, {
      refetchOnMountOrArgChange: true,
    });

  if (isLoading) {
    return (
      <nav className="list-nav" aria-label="Списки задач">
        <ul className="list-nav__list">
          {[0, 1, 2].map((i) => (
            <li key={i} className="list-nav__skeleton" aria-hidden="true" />
          ))}
        </ul>
      </nav>
    );
  }

  if (isError) {
    return (
      <div className="list-nav__error" role="alert">
        <p>Не удалось загрузить списки.</p>
        <button type="button" className="alert__btn" onClick={() => refetch()}>
          Повторить
        </button>
      </div>
    );
  }

  return (
    <nav className="list-nav" aria-label="Списки задач">
      {isFetching && <span className="list-nav__fetching" aria-hidden="true" />}
      <ul className="list-nav__list">
        {lists.map((list) => {
          const tasks = Array.isArray(list.tasks) ? list.tasks : [];
          const active = tasks.filter((t) => !t.completed).length;
          return (
            <li key={list.id}>
              <NavLink
                to={`/lists/${list.id}`}
                className={({ isActive }) =>
                  `list-nav__link${isActive ? ' list-nav__link--active' : ''}`
                }
              >
                <span className="list-nav__title">{list.title}</span>
                <span className="list-nav__count" aria-label={`${active} активных`}>
                  {active}
                </span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
