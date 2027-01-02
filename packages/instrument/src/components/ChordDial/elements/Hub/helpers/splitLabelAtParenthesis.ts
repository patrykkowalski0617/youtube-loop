export interface SplitLabel {
  head: string;
  parenthetical: string | null;
}

export const splitLabelAtParenthesis = (label: string): SplitLabel => {
  const openingBracket = label.indexOf("(");
  if (openingBracket === -1) return { head: label.trim(), parenthetical: null };

  return {
    head: label.slice(0, openingBracket).trim(),
    parenthetical: label.slice(openingBracket).trim(),
  };
};
