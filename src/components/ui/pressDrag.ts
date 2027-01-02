export const PRIMARY_BUTTON = 0;

interface Spot {
  clientX: number;
  clientY: number;
}

interface Press extends Spot {
  button: number;
  pointerId: number;
}

type Travel = (from: Spot, to: Spot) => number;

export const sideways: Travel = (from, to) => to.clientX - from.clientX;
export const upwards: Travel = (from, to) => from.clientY - to.clientY;

export interface PressDrag {
  press: (e: Press, node: Element) => boolean;
  travelled: (e: Press) => number | null;
  release: (e: Press) => boolean;
  consumeDrag: () => boolean;
}

export function createPressDrag(travel: Travel, deadZonePx: number): PressDrag {
  let held: Press | null = null;
  let dragged = false;
  return {
    press: (e, node) => {
      dragged = false;
      if (e.button !== PRIMARY_BUTTON) return false;
      node.setPointerCapture(e.pointerId);
      const { button, pointerId, clientX, clientY } = e;
      held = { button, pointerId, clientX, clientY };
      return true;
    },
    travelled: (e) => {
      if (held?.pointerId !== e.pointerId) return null;
      const distance = travel(held, e);
      if (!dragged && Math.abs(distance) < deadZonePx) return null;
      dragged = true;
      return distance;
    },
    release: (e) => {
      if (held?.pointerId !== e.pointerId) return false;
      held = null;
      return true;
    },
    consumeDrag: () => {
      const was = dragged;
      dragged = false;
      return was;
    },
  };
}
