import { Link } from 'react-router';
import { useGetListsQuery } from '../api/api.js';

export function HomePage() {
  const { data: lists = [], isLoading, isFetching, isError, refetch } =
    useGetListsQuery();

  if (isLoading) {
    return (
      <section className="home">
        <p>Загрузка списков…</p>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="home">
        <h2>Не удалось загрузить данные</h2>
        <button type="button" className="alert__btn" onClick={() => refetch()}>
          Повторить
        </button>
      </section>
    );
  }

  if (lists.length === 0) {
    return (
      <section className="home">
        <h2>Добро пожаловать!</h2>
        <p>Создайте свой первый список в сайдбаре.</p>
      </section>
    );
  }

  return (
    <section className="home">
      {isFetching && <p className="home__fetching">Обновление…</p>}
      <h2>Ваши списки</h2>
      <ul className="home__lists">
        {lists.map((list) => (
          <li key={list.id}>
            <Link to={`/lists/${list.id}`}>{list.title}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
