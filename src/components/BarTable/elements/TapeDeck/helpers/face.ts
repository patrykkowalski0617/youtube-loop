export interface Round {
  x: number;
  y: number;
  radius: number;
}

export type Side = "left" | "right";

export const SIDES: readonly Side[] = ["left", "right"];
export const FACE = { width: 500, height: 200 };
export const FACE_BOX = `0 0 ${FACE.width} ${FACE.height}`;
export const REEL_RADIUS = 76;
export const ROLLER_RADIUS = 11;
export const TAPE_HEIGHT = 170;

const mirrored = (left: Round): Record<Side, Round> => ({
  left,
  right: { ...left, x: FACE.width - left.x },
});

export const REELS = mirrored({ x: 92, y: 84, radius: REEL_RADIUS });
export const ROLLERS = mirrored({ x: 178, y: 177, radius: ROLLER_RADIUS });
export const POSTS = mirrored({ x: 203, y: TAPE_HEIGHT + 4, radius: 4 });
