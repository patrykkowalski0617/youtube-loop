import { type Activations } from "./protocol";

export type BeatWork = Float32Array;

export type BeatNews = { fraction: number } | { activations: Activations } | { failure: string };
