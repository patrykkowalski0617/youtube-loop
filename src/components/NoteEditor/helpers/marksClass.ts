import { joinClasses } from "@/core";
import { type FragmentMarks } from "../hooks/useFragmentMarks";

export const marksClass = (base: string, marks: FragmentMarks): string =>
  joinClasses(
    base,
    marks.current && "current",
    marks.selected && "selected",
    marks.draft !== null && "being-edited",
    marks.hovered && "hovered",
  );
