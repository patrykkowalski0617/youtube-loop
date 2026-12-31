const SEARCH_FIELD_SELECTOR = "#masthead-container input";
const LAYER_EVENTS = ["scroll", "focusin", "focusout"] as const;

export const isMastheadCoverable = (): boolean =>
  window.scrollY <= 0 && !document.activeElement?.matches(SEARCH_FIELD_SELECTOR);

export function watchMasthead(onChange: () => void): () => void {
  const listening = new AbortController();
  for (const type of LAYER_EVENTS) {
    window.addEventListener(type, onChange, { passive: true, signal: listening.signal });
  }
  return () => {
    listening.abort();
  };
}
