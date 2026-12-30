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

export const SAVE_SVG = svg(
  "M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4zm-5 16a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm3-10H5V5h10v4z",
);

export const TIMER_SVG = svg(
  "M9 1h6v2H9zm10 6.4 1.4-1.4A11 11 0 0 0 19 4.6L17.6 6A9 9 0 1 0 19 7.4zM13 14h-2V8h2z",
);

export const PLUS_SVG = svg("M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z");

export const CLOSE_SVG = svg(
  "M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4l5.6 5.6L5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6z",
);

export const FRETBOARD_SVG = svg("M2 6h20v2H2zm0 5h20v2H2zm0 5h20v2H2zM7 6h1v12H7zm8 0h1v12h-1z");
export const PIANO_SVG = svg("M3 4h18v16H3zm2 2v12h3v-5H7V6zm5 0v7H9v5h6v-5h-1V6zm6 0v7h-1v5h4V6z");

export const MINIMIZE_SVG = svg("M6 17h12v2H6z");

export const FRAGMENTS_SVG = svg("M3 5h12v3H3zm6 5.5h12v3H9zM5 16h10v3H5z");

export const CHORD_SVG = svg(
  "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm0 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
);

export const SHAPE_SVG = svg("M5 4h4v4H5zm10 3h4v4h-4zM5 16h4v4H5zm10-2h4v4h-4z");

export const SAVED_SVG = svg("M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z");

export const STATS_SVG = svg("M4 11h4v9H4zm6-7h4v16h-4zm6 10h4v6h-4z");

export const SETTINGS_SVG = svg(
  "M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.4-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3.3h-4L10.6 6a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.4L6.5 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.4 2.5-1a7.6 7.6 0 0 0 1.7 1l.4 2.7h4l.4-2.7a7.6 7.6 0 0 0 1.7-1l2.5 1 2-3.4zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z",
);

export const MINIMIZE_ALL_SVG = svg(
  "M4 18h16v2H4zm7-14h2v8.2l3.6-3.6L18 10l-6 6-6-6 1.4-1.4 3.6 3.6z",
);

export const RESTORE_ALL_SVG = svg("M4 18h16v2H4zm7-4V5.8L7.4 9.4 6 8l6-6 6 6-1.4 1.4L13 5.8V14z");

export const ADD_POINT_SVG = svg("M8 4 1 11l7 7 7-7zm10-1h2v3h3v2h-3v3h-2V8h-3V6h3z");

export const REMOVE_POINT_SVG = svg("M8 4 1 11l7 7 7-7zm7 2h8v2h-8z");
