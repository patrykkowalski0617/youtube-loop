interface Palette {
  readonly [key: string]: string | Palette;
}

export type PaletteValues<T> = {
  [K in keyof T]: T[K] extends string ? string : PaletteValues<T[K]>;
};

export type PaletteOverrides<T> = {
  [K in keyof T]?: T[K] extends string ? string : PaletteOverrides<T[K]>;
};

const PREFIX = "--fretboard";

const toKebab = (key: string) =>
  key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

const paletteVarName = (path: readonly string[]) =>
  [PREFIX, ...path.map(toKebab)].join("-");

export const paletteVars = <T extends Palette>(
  palette: T,
  path: readonly string[] = [],
): PaletteValues<T> =>
  Object.fromEntries(
    Object.entries(palette).map(([key, value]) => [
      key,
      typeof value === "string"
        ? `var(${paletteVarName([...path, key])}, ${value})`
        : paletteVars(value, [...path, key]),
    ]),
  ) as PaletteValues<T>;

export const paletteOverrideVars = (
  overrides: PaletteOverrides<Palette>,
  path: readonly string[] = [],
): Record<string, string> =>
  Object.entries(overrides).reduce<Record<string, string>>(
    (vars, [key, value]) => {
      if (typeof value === "string")
        vars[paletteVarName([...path, key])] = value;
      else if (value)
        Object.assign(vars, paletteOverrideVars(value, [...path, key]));
      return vars;
    },
    {},
  );
