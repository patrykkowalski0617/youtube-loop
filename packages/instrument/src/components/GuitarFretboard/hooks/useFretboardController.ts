import { createContext, useContext } from "react";
import { useStore } from "zustand";

import { OUTSIDE_FRETBOARD } from "../constants";
import {
  type FretboardController,
  type FretboardControllerState,
} from "../helpers/createFretboardController";

export const FretboardControllerContext =
  createContext<FretboardController | null>(null);

export const useFretboardControllerApi = (): FretboardController => {
  const controller = useContext(FretboardControllerContext);
  if (!controller) throw new Error(OUTSIDE_FRETBOARD);
  return controller;
};

export const useFretboardController = <T>(
  selector: (state: FretboardControllerState) => T,
): T => useStore(useFretboardControllerApi(), selector);
