import { type CSSProperties, useRef } from "react";

import { useGlow } from "../../hooks";

const WHEELS = [100, 10, 1] as const;
const DIGITS = Array.from({ length: 10 }, (_, digit) => digit);
const DIGIT_PROPERTY = "--ytloop-digit";

interface TapeCounterProps {
  value: number;
  stopping: boolean;
}

export function TapeCounter({ value, stopping }: TapeCounterProps) {
  const glow = useRef<HTMLSpanElement>(null);
  useGlow(glow, stopping);
  return (
    <div className="ytloop-tape-counter">
      <span ref={glow} className="ytloop-tape-glow" />
      {WHEELS.map((place) => (
        <span key={place} className="ytloop-tape-wheel">
          <span
            className="ytloop-tape-digits"
            style={{ [DIGIT_PROPERTY]: Math.floor(value / place) % 10 } as CSSProperties}
          >
            {DIGITS.map((digit) => (
              <span key={digit}>{digit}</span>
            ))}
          </span>
        </span>
      ))}
      <span className="ytloop-tape-unit">%</span>
    </div>
  );
}
