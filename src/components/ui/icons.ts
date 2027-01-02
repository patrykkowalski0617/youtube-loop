export const LOOP_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
  '<path fill="currentColor" d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>' +
  "</svg>";

const svg = (path: string): string =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="${path}"/></svg>`;

export const TRASH_ICON = {
  __html: svg("M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"),
};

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

export const EDIT_SVG = svg("M4 16.5V20h3.5L18 9.5 14.5 6zM19.4 8.1l1.5-1.5-3.5-3.5-1.5 1.5z");

export const CLOSE_SVG = svg(
  "M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z",
);

export const PLUS_SVG = svg("M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z");

export const FRETBOARD_SVG = svg("M2 6h20v2H2zm0 5h20v2H2zm0 5h20v2H2zM7 6h1v12H7zm8 0h1v12h-1z");
export const PIANO_SVG = svg("M3 4h18v16H3zm2 2v12h14V6h-3v7h-2V6h-4v7H8V6z");

export const DIAL_SVG = svg(
  "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 2a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
);

export const MINIMIZE_SVG = svg("M6 17h12v2H6z");

export const CHEVRON_SVG = svg("M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z");

export const TICK_SVG = svg("M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z");

export const AGAIN_SVG = svg(
  "M17.65 6.35A8 8 0 1 0 19.73 14h-2.08A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4z",
);

export const BARS_SVG = svg("M3 4h8v7H3zm10 0h8v7h-8zM3 13h8v7H3zm10 0h8v7h-8z");

export const TEMPO_SVG = svg(
  "M12 4a10 10 0 0 0-8.66 15h17.32A10 10 0 0 0 12 4zm0 2a8 8 0 0 1 7.42 11H4.58A8 8 0 0 1 12 6zm4.5 2.5-5.6 4.1a1.5 1.5 0 1 0 2.1 2.1z",
);

export const FRAGMENTS_SVG = svg("M3 5h12v3H3zm6 5.5h12v3H9zM5 16h10v3H5z");

export const SAVED_SVG = svg("M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z");

export const STATS_SVG = svg("M4 11h4v9H4zm6-7h4v16h-4zm6 10h4v6h-4z");

export const SETTINGS_SVG = svg(
  "M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.4-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3.3h-4L10.6 6a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.4L6.5 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.4 2.5-1a7.6 7.6 0 0 0 1.7 1l.4 2.7h4l.4-2.7a7.6 7.6 0 0 0 1.7-1l2.5 1 2-3.4zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z",
);

export const COLLAPSE_SVG = svg("M7 9h10a3 3 0 0 1 0 6H7a3 3 0 0 1 0-6z");

export const MINIMIZE_ALL_SVG = svg(
  "M4 18h16v2H4zm7-14h2v8.2l3.6-3.6L18 10l-6 6-6-6 1.4-1.4 3.6 3.6z",
);

export const RESTORE_ALL_SVG = svg("M4 18h16v2H4zm7-4V5.8L7.4 9.4 6 8l6-6 6 6-1.4 1.4L13 5.8V14z");

export const GLOBE_SVG = svg(
  "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm7.9 9h-3.4a15 15 0 0 0-1.4-5.6A8 8 0 0 1 19.9 11zM12 4c.9 0 2.3 2.7 2.5 7h-5C9.7 6.7 11.1 4 12 4zM8.9 5.4A15 15 0 0 0 7.5 11H4.1a8 8 0 0 1 4.8-5.6zM4.1 13h3.4a15 15 0 0 0 1.4 5.6A8 8 0 0 1 4.1 13zm7.9 7c-.9 0-2.3-2.7-2.5-7h5c-.2 4.3-1.6 7-2.5 7zm3.1-1.4a15 15 0 0 0 1.4-5.6h3.4a8 8 0 0 1-4.8 5.6z",
);
