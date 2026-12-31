import { HUB_PRESS_SCALE } from "../../constants";
import { DIAL_GEOMETRY } from "../../geometry";

const { center, gap } = DIAL_GEOMETRY;

const HUB_OUTER_RADIUS = center.diameter / 2;

const TIP_REACH_IN_GAPS = 2.1;

const BASE_INSET = 0.94;

const TIP_RADIUS = HUB_OUTER_RADIUS + gap * TIP_REACH_IN_GAPS;

const BASE_RADIUS = HUB_OUTER_RADIUS * HUB_PRESS_SCALE * BASE_INSET;

export const POINTER_WIDTH = gap * 2.2;

export const POINTER_GRAB_BESIDE = gap * 0.7;

export const POINTER_GRAB_BEYOND = gap;

export const POINTER_LENGTH = TIP_RADIUS - BASE_RADIUS;

export const POINTER_REACH = (TIP_RADIUS + BASE_RADIUS) / 2;
