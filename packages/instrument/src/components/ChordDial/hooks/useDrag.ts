import { useCallback, useEffect, useRef } from "react";
import { mod12 } from "#utils";
import {
  DEFAULT_SNAP_DURATION,
  DEGREES_PER_POSITION,
  FRAME_DURATION_MS,
  FRICTION_COEFFICIENT,
  MAX_PAUSE_DURATION_BEFORE_RELEASE,
  SPIN_END_SNAP_DURATION,
  STOP_VELOCITY_THRESHOLD,
} from "../constants";
import { getPointerCoordinates } from "../helpers";
import { useRingTransition } from "./useRingTransition";

interface UseDragOptions {
  initialShift: number;
  innerRingRef: React.RefObject<HTMLDivElement | null>;
  onRotationChange: (rotation: number) => void;
  onShiftChange: (shift: number) => void;
}

export function useDrag({
  initialShift,
  innerRingRef,
  onRotationChange,
  onShiftChange,
}: UseDragOptions) {
  const drag = useRef({
    isDragging: false,
    hasMoved: false,
    center: { x: 0, y: 0 },
    startAngle: 0,
    currentRotation: initialShift * DEGREES_PER_POSITION,
    shift: initialShift,
    angularVelocity: 0,
    lastMoveTime: 0,
    lastMoveAngle: 0,
    animationFrameId: null as number | null,
  });

  const { applyTransition, clearTransition } = useRingTransition(innerRingRef);

  const emitShift = useCallback(
    (normalizedShift: number) => {
      const d = drag.current;
      if (normalizedShift === d.shift) return;
      d.shift = normalizedShift;
      onShiftChange(normalizedShift);
    },
    [onShiftChange],
  );

  const spinFrameRef = useRef<() => void>(() => {});

  const snapToStep = useCallback(
    (direction: number, duration: string, rotationIn?: number) => {
      const rotation =
        rotationIn !== undefined ? rotationIn : drag.current.currentRotation;
      const steps = rotation / DEGREES_PER_POSITION;
      let finalShift: number;
      if (direction > 0) finalShift = Math.ceil(steps);
      else if (direction < 0) finalShift = Math.floor(steps);
      else finalShift = Math.round(steps);
      const snappedRotation = finalShift * DEGREES_PER_POSITION;
      const newShift = mod12(finalShift);
      drag.current.currentRotation = snappedRotation;
      drag.current.shift = newShift;
      applyTransition(duration);
      onRotationChange(snappedRotation);
      onShiftChange(newShift);
    },
    [applyTransition, onRotationChange, onShiftChange],
  );

  const spinFrame = useCallback(() => {
    const d = drag.current;
    d.currentRotation += d.angularVelocity * FRAME_DURATION_MS;
    const direction = Math.sign(d.angularVelocity);
    d.angularVelocity *= FRICTION_COEFFICIENT;
    emitShift(mod12(Math.round(d.currentRotation / DEGREES_PER_POSITION)));
    onRotationChange(d.currentRotation);
    if (Math.abs(d.angularVelocity) < STOP_VELOCITY_THRESHOLD) {
      d.angularVelocity = 0;
      snapToStep(direction, SPIN_END_SNAP_DURATION, d.currentRotation);
    } else {
      d.animationFrameId = requestAnimationFrame(spinFrameRef.current);
    }
  }, [snapToStep, onRotationChange, emitShift]);

  useEffect(() => {
    spinFrameRef.current = spinFrame;
  }, [spinFrame]);

  const handleDragStart = useCallback(
    (event: React.MouseEvent | React.TouchEvent) => {
      const d = drag.current;
      if (d.animationFrameId) {
        cancelAnimationFrame(d.animationFrameId);
        d.animationFrameId = null;
      }
      d.angularVelocity = 0;
      d.isDragging = true;
      d.hasMoved = false;
      if (innerRingRef.current) {
        clearTransition();
        const rect = innerRingRef.current.getBoundingClientRect();
        d.center = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        };
      }
      const coords = getPointerCoordinates(event);
      const angle =
        Math.atan2(coords.y - d.center.y, coords.x - d.center.x) *
        (180 / Math.PI);
      d.startAngle = angle - d.currentRotation;
      d.lastMoveAngle = angle;
      d.lastMoveTime = performance.now();
    },
    [clearTransition, innerRingRef],
  );

  const handleDragMove = useCallback(
    (event: MouseEvent | TouchEvent) => {
      const d = drag.current;
      if (!d.isDragging) return;
      const coords = getPointerCoordinates(event);
      const currentAngle =
        Math.atan2(coords.y - d.center.y, coords.x - d.center.x) *
        (180 / Math.PI);
      const now = performance.now();
      const timeDelta = now - d.lastMoveTime;
      let angleDelta = currentAngle - d.lastMoveAngle;
      if (angleDelta > 180) angleDelta -= 360;
      else if (angleDelta < -180) angleDelta += 360;
      if (timeDelta > 0) d.angularVelocity = angleDelta / timeDelta;
      if (Math.abs(angleDelta) > 2) d.hasMoved = true;
      d.lastMoveTime = now;
      d.lastMoveAngle = currentAngle;
      d.currentRotation = currentAngle - d.startAngle;
      emitShift(mod12(Math.round(d.currentRotation / DEGREES_PER_POSITION)));
      onRotationChange(d.currentRotation);
      if (event.cancelable) event.preventDefault();
    },
    [onRotationChange, emitShift],
  );

  const handleDragEnd = useCallback(() => {
    const d = drag.current;
    if (!d.isDragging) return;
    d.isDragging = false;
    if (
      performance.now() - d.lastMoveTime >
      MAX_PAUSE_DURATION_BEFORE_RELEASE
    ) {
      d.angularVelocity = 0;
    }
    if (Math.abs(d.angularVelocity) > STOP_VELOCITY_THRESHOLD) {
      d.animationFrameId = requestAnimationFrame(spinFrameRef.current);
    } else {
      snapToStep(0, DEFAULT_SNAP_DURATION, d.currentRotation);
    }
  }, [snapToStep]);

  useEffect(() => {
    document.addEventListener("mousemove", handleDragMove);
    document.addEventListener("mouseup", handleDragEnd);
    document.addEventListener("touchmove", handleDragMove, { passive: false });
    document.addEventListener("touchend", handleDragEnd);
    return () => {
      document.removeEventListener("mousemove", handleDragMove);
      document.removeEventListener("mouseup", handleDragEnd);
      document.removeEventListener("touchmove", handleDragMove);
      document.removeEventListener("touchend", handleDragEnd);
    };
  }, [handleDragMove, handleDragEnd]);

  const stopAndSnap = useCallback(() => {
    const d = drag.current;
    d.angularVelocity = 0;
    if (d.animationFrameId) {
      cancelAnimationFrame(d.animationFrameId);
      d.animationFrameId = null;
    }
    const approxShift = Math.round(d.currentRotation / DEGREES_PER_POSITION);
    const snappedRotation = approxShift * DEGREES_PER_POSITION;
    const newShift = mod12(approxShift);
    d.currentRotation = snappedRotation;
    d.shift = newShift;
    return { snappedRotation, newShift };
  }, []);

  const rotateTo = useCallback(
    (targetShift: number) => {
      const d = drag.current;
      if (d.animationFrameId) {
        cancelAnimationFrame(d.animationFrameId);
        d.animationFrameId = null;
      }
      d.angularVelocity = 0;
      d.isDragging = false;
      const targetBase = targetShift * DEGREES_PER_POSITION;
      const n = Math.round((d.currentRotation - targetBase) / 360);
      const targetRotation = n * 360 + targetBase;
      d.currentRotation = targetRotation;
      d.shift = targetShift;
      applyTransition(DEFAULT_SNAP_DURATION);
      onRotationChange(targetRotation);
      onShiftChange(targetShift);
    },
    [applyTransition, onRotationChange, onShiftChange],
  );

  const handleNoteClick = useCallback(
    (targetShift: number) => {
      if (drag.current.hasMoved) return;
      rotateTo(targetShift);
    },
    [rotateTo],
  );

  return {
    handleDragStart,
    stopAndSnap,
    handleNoteClick,
  };
}
