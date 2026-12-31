export const ignoreThrow = (action: () => void): void => {
  try {
    action();
  } catch {
    return;
  }
};
