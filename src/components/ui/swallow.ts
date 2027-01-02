export function swallow(e: Pick<Event, "preventDefault" | "stopPropagation">): void {
  e.preventDefault();
  e.stopPropagation();
}
