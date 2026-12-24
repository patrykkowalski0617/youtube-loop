const TEXT_ENTRY_SELECTOR = "textarea, select, [contenteditable]:not([contenteditable='false'])";
const TEXT_INPUT_TYPES: ReadonlySet<string> = new Set([
  "text",
  "search",
  "email",
  "url",
  "tel",
  "password",
  "number",
  "date",
  "datetime-local",
  "month",
  "time",
  "week",
]);

function isEditable(node: EventTarget | null): boolean {
  if (node instanceof HTMLInputElement) return TEXT_INPUT_TYPES.has(node.type);
  return node instanceof HTMLElement && node.closest(TEXT_ENTRY_SELECTOR) !== null;
}

function deepActiveElement(): Element | null {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

export function isEditableTarget(target: EventTarget | null): boolean {
  return isEditable(target) || isEditable(deepActiveElement());
}
