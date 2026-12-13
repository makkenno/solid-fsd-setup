import { defineRule } from "@oxlint/plugins";

import { attributeNameOf, stringListOption } from "../lib/ast.ts";

const DEFAULT_EVENTS = ["mouseenter", "mouseover", "pointerenter"];

/** `onMouseEnter`, `onmouseenter` and Solid's `on:mouseenter` all name the `mouseenter` event */
const eventNameOf = (attribute: string): string | undefined => {
  const lower = attribute.toLowerCase();
  if (lower.startsWith("on:")) {
    return lower.slice(3);
  }
  if (lower.startsWith("on")) {
    return lower.slice(2);
  }
  return undefined;
};

/**
 * Hover is for highlighting only. Opening menus or selecting items on hover leaves touch and
 * keyboard users without a way in. Use Panda's `_hover` for the highlight instead.
 */
export const noHoverInteraction = defineRule({
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow hover event handlers; hover is for highlighting with `_hover` only.",
    },
    messages: {
      hover:
        "{{attribute}} は使わないでください。ホバーは見た目の強調（Panda の _hover）だけに使い、開く・選ぶ操作はクリックやキーボードで行います。",
    },
    schema: [
      {
        type: "object",
        properties: { events: { type: "array", items: { type: "string" } } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const events = new Set(
      stringListOption(context, "events", DEFAULT_EVENTS).map((event) =>
        event.toLowerCase()
      )
    );

    return {
      JSXAttribute(node) {
        const attribute = attributeNameOf(node);
        const event = eventNameOf(attribute);
        if (event !== undefined && events.has(event)) {
          context.report({
            node: node.name,
            messageId: "hover",
            data: { attribute },
          });
        }
      },
    };
  },
});
