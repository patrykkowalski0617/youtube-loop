const ALLOWED = [
  /^\s*eslint[\s-]/,
  /^\s*@ts-/,
  /^\s*prettier-ignore/,
  /^\s*@vite-ignore/,
  /^\s*@vitest-environment\s/,
  /^\/\s*<reference\s/,
  /^\*?\s*@(public|internal)\s*$/,
];

const isDirective = (text) => ALLOWED.some((pattern) => pattern.test(text));

export const noComments = {
  meta: {
    type: "suggestion",
    schema: [],
    messages: {
      comment: "No comments: rename or restructure instead; rationale goes in the commit message.",
    },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (!isDirective(comment.value))
            context.report({ loc: comment.loc, messageId: "comment" });
        }
      },
    };
  },
};
