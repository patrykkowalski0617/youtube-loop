export const joinClasses = (...names: (string | false)[]): string =>
  names.filter(Boolean).join(" ");
