import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: BASE_URL }),
  tagTypes: ['List', 'Task'],
  endpoints: (build) => ({

    getLists: build.query({
      query: () => '/lists',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'List', id })),
              { type: 'List', id: 'ALL' },
            ]
          : [{ type: 'List', id: 'ALL' }],
    }),

    addList: build.mutation({
      query: (list) => ({
        url: '/lists',
        method: 'POST',
        body: list,
      }),
      invalidatesTags: [{ type: 'List', id: 'ALL' }],
    }),

    renameList: build.mutation({
      query: ({ id, title }) => ({
        url: `/lists/${id}`,
        method: 'PATCH',
        body: { title },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'List', id },
        { type: 'List', id: 'ALL' },
      ],
    }),

    deleteList: build.mutation({
      query: ({ id }) => ({
        url: `/lists/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [
        { type: 'List', id: 'ALL' },
        { type: 'Task', id: 'ALL' },
      ],
    }),

    getAllTasks: build.query({
      query: () => '/tasks',
      providesTags: [{ type: 'Task', id: 'ALL' }],
    }),

    getTasks: build.query({
      query: (listId) => `/tasks?listId=${listId}&_sort=createdAt`,
      providesTags: (result, error, listId) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Task', id })),
              { type: 'Task', id: listId },
              { type: 'Task', id: 'ALL' },
            ]
          : [{ type: 'Task', id: listId }],
    }),

    addTask: build.mutation({
      query: (task) => ({
        url: '/tasks',
        method: 'POST',
        body: task,
      }),
      invalidatesTags: (result, error, { listId }) => [
        { type: 'Task', id: listId },
        { type: 'List', id: 'COUNTS' },
      ],
    }),

    updateTask: build.mutation({
      query: ({ id, changes }) => ({
        url: `/tasks/${id}`,
        method: 'PATCH',
        body: changes,
      }),
      invalidatesTags: (result, error, { listId }) => [
        { type: 'Task', id: listId },
        { type: 'List', id: 'COUNTS' },
      ],
    }),

    deleteTask: build.mutation({
      query: ({ id }) => ({
        url: `/tasks/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { listId }) => [
        { type: 'Task', id: listId },
        { type: 'List', id: 'COUNTS' },
      ],
    }),
  }),
});

export const {
  useGetListsQuery,
  useAddListMutation,
  useRenameListMutation,
  useDeleteListMutation,
  useGetAllTasksQuery,
  useGetTasksQuery,
  useAddTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} = apiSlice;
