import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { notifyError } from '../features/notifications/uiSlice.js';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

const TAG_LIST = 'List';
const TAG_TASK = 'Task';
const TAG_COUNTS = 'COUNTS';

const sortByCreatedAt = (tasks) =>
  [...tasks].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: BASE_URL }),
  tagTypes: [TAG_LIST, TAG_TASK, TAG_COUNTS],
  endpoints: (builder) => ({
    getLists: builder.query({
      query: () => '/lists?_embed=tasks',
      providesTags: (result) =>
        result
          ? [
              ...result.map((l) => ({ type: TAG_LIST, id: l.id })),
              { type: TAG_LIST, id: 'LIST' },
              { type: TAG_COUNTS },
            ]
          : [
              { type: TAG_LIST, id: 'LIST' },
              { type: TAG_COUNTS },
            ],
    }),

    addList: builder.mutation({
      queryFn: (payload) => ({
        url: '/lists',
        method: 'POST',
        body: { ...payload, id: payload.id ?? crypto.randomUUID() },
      }),
      invalidatesTags: [{ type: TAG_LIST, id: 'LIST' }, { type: TAG_COUNTS }],
    }),

    renameList: builder.mutation({
      query: ({ id, title }) => ({
        url: `/lists/${id}`,
        method: 'PATCH',
        body: { title },
      }),
      async onQueryStarted({ id, title }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          api.util.updateQueryData('getLists', undefined, (draft) => {
            const list = draft.find((l) => l.id === id);
            if (list) list.title = title;
          })
        );

        try {
          await queryFulfilled;
        } catch (error) {
          patch.undo();
          dispatch(
            notifyError(
              `Не удалось переименовать список: ${error?.error?.data?.error ?? error?.message ?? 'сеть'}`
            )
          );
        }
      },
      invalidatesTags: (result, error, { id }) => [
        { type: TAG_LIST, id },
        { type: TAG_LIST, id: 'LIST' },
      ],
    }),

    deleteList: builder.mutation({
      queryFn: async ({ id }, _api, _extra, baseQuery) => {
        const tasksRes = await baseQuery(`/tasks?listId=${id}`);
        if (tasksRes.error) return { error: tasksRes.error };

        const tasks = tasksRes.data ?? [];
        for (const task of tasks) {
          const del = await baseQuery({
            url: `/tasks/${task.id}`,
            method: 'DELETE',
          });
          if (del.error) return { error: del.error };
        }

        const listDel = await baseQuery({
          url: `/lists/${id}`,
          method: 'DELETE',
        });
        if (listDel.error) return { error: listDel.error };

        return { data: { id } };
      },
      invalidatesTags: (result, error, { id }) => [
        { type: TAG_LIST, id },
        { type: TAG_LIST, id: 'LIST' },
        { type: TAG_TASK, id },
        { type: TAG_COUNTS },
      ],
    }),

    getTasks: builder.query({
      query: (listId) => `/tasks?listId=${listId}&_sort=createdAt`,
      providesTags: (result, error, listId) => [
        { type: TAG_TASK, id: listId },
      ],
    }),

    addTask: builder.mutation({
      query: (task) => ({
        url: '/tasks',
        method: 'POST',
        body: { ...task, id: task.id ?? crypto.randomUUID() },
      }),
      async onQueryStarted(task, { dispatch, queryFulfilled }) {
        const { listId } = task;
        const newTask = { ...task, id: task.id ?? crypto.randomUUID() };

        const patch = dispatch(
          api.util.updateQueryData('getTasks', listId, (draft) => {
            draft.push(newTask);
            return sortByCreatedAt(draft);
          })
        );

        try {
          await queryFulfilled;
        } catch (error) {
          patch.undo();
          dispatch(
            notifyError(
              `Не удалось добавить задачу: ${error?.error?.data?.error ?? error?.message ?? 'сеть'}`,
              { label: 'Повторить', type: 'retry/addTask', payload: newTask }
            )
          );
        }
      },
      invalidatesTags: (result, error, { listId }) => [
        { type: TAG_TASK, id: listId },
        { type: TAG_COUNTS },
        { type: TAG_LIST, id: 'LIST' },
      ],
    }),

    updateTask: builder.mutation({
      query: (task) => ({
        url: `/tasks/${task.id}`,
        method: 'PUT',
        body: task,
      }),
      async onQueryStarted(task, { dispatch, queryFulfilled }) {
        const { listId } = task;

        const patch = dispatch(
          api.util.updateQueryData('getTasks', listId, (draft) => {
            const idx = draft.findIndex((t) => t.id === task.id);
            if (idx !== -1) draft[idx] = task;
          })
        );

        const patchLists = dispatch(
          api.util.updateQueryData('getLists', undefined, (draft) => {
            const list = draft.find((l) => l.id === listId);
            if (!list || !Array.isArray(list.tasks)) return;
            const idx = list.tasks.findIndex((t) => t.id === task.id);
            if (idx !== -1) list.tasks[idx] = task;
          })
        );

        try {
          await queryFulfilled;
        } catch (error) {
          patch.undo();
          patchLists.undo();
          dispatch(
            notifyError(
              `Не удалось обновить задачу: ${error?.error?.data?.error ?? error?.message ?? 'сеть'}`
            )
          );
        }
      },
      invalidatesTags: (result, error, { listId }) => [
        { type: TAG_TASK, id: listId },
        { type: TAG_COUNTS },
      ],
    }),

    deleteTask: builder.mutation({
      query: ({ id }) => ({
        url: `/tasks/${id}`,
        method: 'DELETE',
      }),
      async onQueryStarted({ id, listId }, { dispatch, queryFulfilled }) {
        let removedTask = null;
        let removedIndex = -1;

        const patch = dispatch(
          api.util.updateQueryData('getTasks', listId, (draft) => {
            removedIndex = draft.findIndex((t) => t.id === id);
            if (removedIndex !== -1) {
              removedTask = draft[removedIndex];
              draft.splice(removedIndex, 1);
            }
          })
        );

        const patchLists = dispatch(
          api.util.updateQueryData('getLists', undefined, (draft) => {
            const list = draft.find((l) => l.id === listId);
            if (!list || !Array.isArray(list.tasks)) return;
            list.tasks = list.tasks.filter((t) => t.id !== id);
          })
        );

        try {
          await queryFulfilled;
        } catch (error) {
          patch.undo();
          patchLists.undo();
          dispatch(
            notifyError(
              `Не удалось удалить задачу: ${error?.error?.data?.error ?? error?.message ?? 'сеть'}`
            )
          );
        }
      },
      invalidatesTags: (result, error, { listId }) => [
        { type: TAG_TASK, id: listId },
        { type: TAG_COUNTS },
        { type: TAG_LIST, id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetListsQuery,
  useGetTasksQuery,
  useAddListMutation,
  useRenameListMutation,
  useDeleteListMutation,
  useAddTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} = api;
