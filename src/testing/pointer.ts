import { fireEvent } from "@testing-library/react";

interface Place {
  x?: number;
  y?: number;
  altKey?: boolean;
  button?: number;
}

const details = ({ x = 0, y = 0, ...rest }: Place) => ({
  clientX: x,
  clientY: y,
  pointerId: 1,
  ...rest,
});

export const letPointersBeCaptured = (): void => {
  HTMLElement.prototype.setPointerCapture = () => undefined;
};

export const press = (node: Element | Window, place: Place = {}): boolean =>
  fireEvent.pointerDown(node, details(place));

export const dragTo = (node: Element | Window, place: Place): boolean =>
  fireEvent.pointerMove(node, details(place));

export const letGo = (node: Element | Window): boolean => fireEvent.pointerUp(node, details({}));

export const interrupt = (node: Element | Window): boolean =>
  fireEvent.pointerCancel(node, details({}));
