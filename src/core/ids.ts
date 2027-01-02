export const ID_RADIX = 36;
const ID_RANDOM_LENGTH = 4;

export function newId(prefix: string): string {
  const time = Date.now().toString(ID_RADIX);
  const random = Math.random()
    .toString(ID_RADIX)
    .slice(2, 2 + ID_RANDOM_LENGTH);
  return `${prefix}${time}${random}`;
}
