import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

import {
  jsxAncestorsOf,
  jsxBaseNameOf,
  jsxNameOf,
  stringListOption,
} from "../lib/ast.ts";

const DEFAULT_OVERLAYS = [
  "AlertDialog",
  "Dialog",
  "Drawer",
  "Modal",
  "Popover",
  "Sheet",
];
const DEFAULT_CONDITIONALS = ["Match", "Show"];

/** Whether an ancestor renders its children only under a condition */
const rendersConditionally = (
  ancestor: ESTree.Node,
  conditionals: ReadonlySet<string>
): boolean => {
  if (ancestor.type === "LogicalExpression") {
    return (
      ancestor.operator === "&&" ||
      ancestor.operator === "||" ||
      ancestor.operator === "??"
    );
  }
  if (ancestor.type === "ConditionalExpression") {
    return true;
  }
  return (
    ancestor.type === "JSXElement" &&
    conditionals.has(jsxNameOf(ancestor.openingElement.name))
  );
};

/**
 * Overlays must stay mounted and open through their `open` prop. Rendering them conditionally
 * removes the content before the exit animation finishes and breaks focus return.
 */
export const noConditionalOverlay = defineRule({
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow rendering overlays conditionally; open them with the `open` prop.",
    },
    messages: {
      conditional:
        "<{{component}}> を条件付きで描画しないでください。常に描画し、open で開閉してください（閉じるアニメーションの途中で中身が消えるため）。",
    },
    schema: [
      {
        type: "object",
        properties: {
          components: { type: "array", items: { type: "string" } },
          conditionals: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const overlays = new Set(
      stringListOption(context, "components", DEFAULT_OVERLAYS)
    );
    const conditionals = new Set(
      stringListOption(context, "conditionals", DEFAULT_CONDITIONALS)
    );

    return {
      JSXElement(node) {
        const component = jsxNameOf(node.openingElement.name);
        if (!overlays.has(jsxBaseNameOf(node.openingElement.name))) {
          return;
        }
        // Parts such as <Dialog.Content> inside an always-mounted <Dialog.Root> are fine;
        // only the outermost overlay element decides whether the overlay is mounted
        const ancestors = jsxAncestorsOf(node);
        const insideSameOverlay = ancestors.some(
          (ancestor) =>
            ancestor.type === "JSXElement" &&
            overlays.has(jsxBaseNameOf(ancestor.openingElement.name))
        );
        if (insideSameOverlay) {
          return;
        }
        const isConditional = ancestors.some((ancestor) =>
          rendersConditionally(ancestor, conditionals)
        );
        if (isConditional) {
          context.report({
            node: node.openingElement,
            messageId: "conditional",
            data: { component },
          });
        }
      },
    };
  },
});
