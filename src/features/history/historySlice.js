import { createSlice } from '@reduxjs/toolkit';

const HISTORY_LIMIT = 50;

const initialState = {
  past: [],
  future: [],
  pending: false,
};

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    historyStepPushed(state, action) {
      state.past.push(action.payload);
      if (state.past.length > HISTORY_LIMIT) {
        state.past.shift();
      }
      state.future = [];
    },
    historyPendingSet(state, action) {
      state.pending = action.payload;
    },
    historyUndone(state) {
      if (state.past.length === 0) return;
      const step = state.past.pop();
      state.future.push(step);
    },
    historyRedone(state) {
      if (state.future.length === 0) return;
      const step = state.future.pop();
      state.past.push(step);
    },
    historyCleared(state) {
      state.past = [];
      state.future = [];
      state.pending = false;
    },
  },
});

export const {
  historyStepPushed,
  historyPendingSet,
  historyUndone,
  historyRedone,
  historyCleared,
} = historySlice.actions;

export const selectHistoryPast = (state) => state.history.past;
export const selectHistoryFuture = (state) => state.history.future;
export const selectHistoryPending = (state) => state.history.pending;
export const selectCanUndo = (state) => state.history.past.length > 0;
export const selectCanRedo = (state) => state.history.future.length > 0;

export default historySlice.reducer;
