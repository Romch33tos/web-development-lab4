import { api } from '../../api/api.js';
import {
  historyStepPushed,
  historyPendingSet,
  historyUndone,
  historyRedone,
} from './historySlice.js';
import {
  notifyError,
  notifyInfo,
  notifySuccess,
} from '../notifications/uiSlice.js';

const runEndpoint = async (dispatch, endpointName, arg) => {
  const action = dispatch(api.endpoints[endpointName].initiate(arg));
  try {
    await action.unwrap();
    return { ok: true };
  } catch (error) {
    return { ok: false, error };
  } finally {
    action.reset();
  }
};

export const perform = (step) => async (dispatch) => {
  const { endpoint, arg, inverseEndpoint, inverseArg, label } = step;

  dispatch(historyPendingSet(true));

  try {
    const result = await runEndpoint(dispatch, endpoint, arg);
    if (!result.ok) {
      return { ok: false };
    }

    dispatch(
      historyStepPushed({
        endpoint: inverseEndpoint,
        arg: inverseArg,
        inverseEndpoint: endpoint,
        inverseArg: arg,
        label,
      })
    );

    return { ok: true };
  } finally {
    dispatch(historyPendingSet(false));
  }
};

export const undo = () => async (dispatch, getState) => {
  const state = getState();
  if (state.history.pending) return;
  if (state.history.past.length === 0) return;

  const step = state.history.past[state.history.past.length - 1];

  dispatch(historyPendingSet(true));
  try {
    const result = await runEndpoint(
      dispatch,
      step.endpoint,
      step.arg
    );
    if (!result.ok) {
      dispatch(
        notifyError(
          `Не удалось отменить «${step.label ?? 'действие'}»: ${
            result.error?.data?.error ?? result.error?.message ?? 'сеть'
          }`
        )
      );
      return;
    }

    dispatch(historyUndone());
    dispatch(notifyInfo(`Отменено: ${step.label ?? 'действие'}`));
  } finally {
    dispatch(historyPendingSet(false));
  }
};

export const redo = () => async (dispatch, getState) => {
  const state = getState();
  if (state.history.pending) return;
  if (state.history.future.length === 0) return;

  const step = state.history.future[state.history.future.length - 1];

  dispatch(historyPendingSet(true));
  try {
    const result = await runEndpoint(
      dispatch,
      step.inverseEndpoint,
      step.inverseArg
    );
    if (!result.ok) {
      dispatch(
        notifyError(
          `Не удалось повторить «${step.label ?? 'действие'}»: ${
            result.error?.data?.error ?? result.error?.message ?? 'сеть'
          }`
        )
      );
      return;
    }

    dispatch(historyRedone());
    dispatch(notifySuccess(`Повторено: ${step.label ?? 'действие'}`));
  } finally {
    dispatch(historyPendingSet(false));
  }
};

export const retryCommand = (endpoint, arg) => async (dispatch) => {
  dispatch(historyPendingSet(true));
  try {
    const result = await runEndpoint(dispatch, endpoint, arg);
    if (!result.ok) {
      dispatch(
        notifyError(
          `Не удалось повторить: ${
            result.error?.data?.error ?? result.error?.message ?? 'сеть'
          }`
        )
      );
    }
  } finally {
    dispatch(historyPendingSet(false));
  }
};
