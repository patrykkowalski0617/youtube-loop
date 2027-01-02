export const svgUrl = (width: number, height: number, parts: string[]): string => {
  const open = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">`;
  return `data:image/svg+xml,${encodeURIComponent([open, ...parts, "</svg>"].join(""))}`;
};
