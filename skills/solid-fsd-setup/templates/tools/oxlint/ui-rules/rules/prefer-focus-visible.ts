import { defineRule } from "@oxlint/plugins";

import { keyNameOf } from "../lib/ast.ts";

/** `:focus` as a whole selector part, not `:focus-visible` or `:focus-within` */
const PLAIN_FOCUS_SELECTOR = /:focus(?![\w-])/u;

/**
 * Focus styles must use `_focusVisible`, so the focus ring appears for keyboard users only.
 * `_focus` and `&:focus` also fire on mouse and touch.
 */
export const preferFocusVisible = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description: "Use `_focusVisible` instead of `_focus` in Panda styles.",
    },
    messages: {
      focus:
        "{{key}} ではなく _focusVisible（&:focus-visible）を使ってください。フォーカスの表示はキーボード操作のときだけ出します。",
    },
    schema: [],
  },
  create(context) {
    return {
      Property(node) {
        // Only style objects, not destructuring patterns such as `const { _focus } = props`
        if (node.parent.type !== "ObjectExpression") {
          return;
        }
        const key = keyNameOf(node);
        if (key === undefined) {
          return;
        }
        if (key === "_focus" || PLAIN_FOCUS_SELECTOR.test(key)) {
          context.report({ node: node.key, messageId: "focus", data: { key } });
        }
      },
    };
  },
});
