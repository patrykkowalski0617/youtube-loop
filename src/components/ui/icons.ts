export const LOOP_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
  '<path fill="currentColor" d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>' +
  "</svg>";

const svg = (path: string): string =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="${path}"/></svg>`;

export const TRASH_SVG = svg(
  "M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
);

export const UNDO_SVG = svg(
  "M12.5 8c-2.65 0-5.05 1-6.9 2.6L2 7v9h9l-3.62-3.62A7.96 7.96 0 0 1 12.5 10.5c3.54 0 6.55 2.31 7.6 5.5l2.37-.78A10.5 10.5 0 0 0 12.5 8z",
);

export const REDO_SVG = svg(
  "M18.4 10.6A10.5 10.5 0 0 0 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16a7.99 7.99 0 0 1 7.6-5.5c1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z",
);

export const PLAY_SVG = svg("M8 5v14l11-7z");

export const PAUSE_SVG = svg("M6 5h4v14H6zm8 0h4v14h-4z");

export const PLAY_FROM_START_SVG = svg("M5 5h2v14H5zm4 0v14l11-7z");
