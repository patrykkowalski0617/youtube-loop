import { useCallback, useEffect, useRef, type TouchEvent } from "react";

const DOUBLE_TAP_MS = 280;
const HOLD_MS = 500;
const MOVE_TOLERANCE_PX = 10;

export interface DoubleTapOrHoldHandlers {
  handleClick: () => void;
  handleTouchStart: (event: TouchEvent) => void;
  handleTouchMove: (event: TouchEvent) => void;
  handleTouchEnd: () => void;
  handleTouchCancel: () => void;
}

export const useDoubleTapOrHold = (
  onSingle: () => void,
  onDouble: () => void,
): DoubleTapOrHoldHandlers => {
  const pendingClickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdFired = useRef(false);
  const touchOrigin = useRef<{ x: number; y: number } | null>(null);

  const clearPendingClick = () => {
    if (pendingClickTimer.current) {
      clearTimeout(pendingClickTimer.current);
      pendingClickTimer.current = null;
    }
  };

  const clearHoldTimer = () => {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
  };

  const handleClick = useCallback(() => {
    if (holdFired.current) {
      holdFired.current = false;
      return;
    }

    if (pendingClickTimer.current) {
      clearPendingClick();
      onDouble();
      return;
    }

    pendingClickTimer.current = setTimeout(() => {
      pendingClickTimer.current = null;
      onSingle();
    }, DOUBLE_TAP_MS);
  }, [onSingle, onDouble]);

  const handleTouchStart = useCallback(
    (event: TouchEvent) => {
      const touch = event.touches[0];
      touchOrigin.current = touch
        ? { x: touch.clientX, y: touch.clientY }
        : null;
      holdFired.current = false;
      clearHoldTimer();
      holdTimer.current = setTimeout(() => {
        holdFired.current = true;
        clearPendingClick();
        onDouble();
      }, HOLD_MS);
    },
    [onDouble],
  );

  const handleTouchMove = useCallback((event: TouchEvent) => {
    const touch = event.touches[0];
    if (!touch || !touchOrigin.current) return;
    const dx = touch.clientX - touchOrigin.current.x;
    const dy = touch.clientY - touchOrigin.current.y;
    if (Math.hypot(dx, dy) > MOVE_TOLERANCE_PX) clearHoldTimer();
  }, []);

  const handleTouchEnd = useCallback(() => {
    clearHoldTimer();
  }, []);

  useEffect(
    () => () => {
      clearPendingClick();
      clearHoldTimer();
    },
    [],
  );

  return {
    handleClick,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleTouchCancel: handleTouchEnd,
  };
};
