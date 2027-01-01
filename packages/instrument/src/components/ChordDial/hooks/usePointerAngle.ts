import { useState } from "react";

import { shortestAngleTo } from "#utils";

export const usePointerAngle = (targetAngle: number) => {
  const [travelled, setTravelled] = useState({
    angle: targetAngle,
    target: targetAngle,
  });

  if (travelled.target !== targetAngle) {
    setTravelled({
      angle: shortestAngleTo(travelled.angle, targetAngle),
      target: targetAngle,
    });
  }

  return travelled.angle;
};
