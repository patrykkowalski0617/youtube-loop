const DRAWN_DECIMALS = 2;

export const drawn = (value: number): number => Number(value.toFixed(DRAWN_DECIMALS));
