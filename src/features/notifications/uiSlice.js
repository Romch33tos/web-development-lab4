import { createSlice, nanoid } from '@reduxjs/toolkit';

const MAX_NOTIFICATIONS = 5;

/**
 * Уведомление:
 * {
 *   id: string,
 *   kind: 'success' | 'error' | 'info',
 *   message: string,
 *   action?: { label: string, type: string, payload?: unknown },
 *   sticky?: boolean // не авто-скрывать (например, ошибка с retry)
 * }
 */
const initialState = {
  items: [],
};

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    notifyAdded: {
      reducer(state, action) {
        state.items.push(action.payload);
        while (state.items.length > MAX_NOTIFICATIONS) {
          state.items.shift();
        }
      },
      prepare({ kind = 'info', message, action, sticky = false }) {
        return {
          payload: {
            id: nanoid(),
            kind,
            message,
            action: action ?? null,
            sticky,
          },
        };
      },
    },
    notifyRemoved(state, action) {
      state.items = state.items.filter((n) => n.id !== action.payload);
    },
    notificationsCleared(state) {
      state.items = [];
    },
  },
});

export const { notifyAdded, notifyRemoved, notificationsCleared } =
  notificationsSlice.actions;

export const selectNotifications = (state) => state.notifications.items;

export const notifySuccess = (message, action) => (dispatch) =>
  dispatch(notifyAdded({ kind: 'success', message, action }));

export const notifyError = (message, action) => (dispatch) =>
  dispatch(
    notifyAdded({ kind: 'error', message, action, sticky: Boolean(action) })
  );

export const notifyInfo = (message, action) => (dispatch) =>
  dispatch(notifyAdded({ kind: 'info', message, action }));

export default notificationsSlice.reducer;
