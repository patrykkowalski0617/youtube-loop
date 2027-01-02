const FIXED_CLASS = "is-fixed";

export const WINDOW_HEAD_CLASS = "ytloop-head";
export const FIXED_HEAD_CLASS = `${WINDOW_HEAD_CLASS} ${FIXED_CLASS}`;
export const WINDOW_GRIP_SELECTOR = `.${WINDOW_HEAD_CLASS}:not(.${FIXED_CLASS})`;
