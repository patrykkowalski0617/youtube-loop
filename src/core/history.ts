import { HISTORY_LIMIT } from "./constants";

export interface History<T> {
  past: T[];
  future: T[];
}

export interface HistoryStep<T> {
  history: History<T>;
  value: T;
}

export const emptyHistory = <T>(): History<T> => ({ past: [], future: [] });

export const canUndo = <T>(history: History<T>): boolean => history.past.length > 0;

export const canRedo = <T>(history: History<T>): boolean => history.future.length > 0;

export function recorded<T>(history: History<T>, current: T, limit = HISTORY_LIMIT): History<T> {
  return { past: [...history.past, current].slice(-limit), future: [] };
}

export function undone<T>(history: History<T>, current: T): HistoryStep<T> | null {
  const value = history.past.at(-1);
  if (value === undefined) return null;
  return {
    history: { past: history.past.slice(0, -1), future: [current, ...history.future] },
    value,
  };
}

export function redone<T>(history: History<T>, current: T): HistoryStep<T> | null {
  const [value, ...future] = history.future;
  if (value === undefined) return null;
  return { history: { past: [...history.past, current], future }, value };
}
