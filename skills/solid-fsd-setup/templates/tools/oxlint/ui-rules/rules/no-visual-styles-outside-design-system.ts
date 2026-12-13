import { defineRule } from "@oxlint/plugins";
import type { Context, ESTree } from "@oxlint/plugins";

import { calleeNameOf, keyNameOf, stringListOption } from "../lib/ast.ts";

/** Panda's css() and the layout patterns that take a style object */
const DEFAULT_CALLEES = [
  "aspectRatio",
  "bleed",
  "box",
  "center",
  "circle",
  "container",
  "css",
  "flex",
  "float",
  "grid",
  "gridItem",
  "hstack",
  "square",
  "stack",
  "vstack",
  "wrap",
];

/** Layout and spacing only. Everything that changes how a thing looks belongs to shared/ui. */
const DEFAULT_ALLOWED = [
  // display and position
  "display",
  "position",
  "inset",
  "insetInline",
  "insetBlock",
  "insetInlineStart",
  "insetInlineEnd",
  "insetBlockStart",
  "insetBlockEnd",
  "top",
  "right",
  "bottom",
  "left",
  "zIndex",
  "hideFrom",
  "hideBelow",
  // gap
  "gap",
  "rowGap",
  "columnGap",
  // padding
  "padding",
  "paddingInline",
  "paddingBlock",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "paddingInlineStart",
  "paddingInlineEnd",
  "paddingBlockStart",
  "paddingBlockEnd",
  "p",
  "px",
  "py",
  "pt",
  "pr",
  "pb",
  "pl",
  "ps",
  "pe",
  // margin
  "margin",
  "marginInline",
  "marginBlock",
  "marginTop",
  "marginRight",
  "marginBottom",
  "marginLeft",
  "marginInlineStart",
  "marginInlineEnd",
  "marginBlockStart",
  "marginBlockEnd",
  "m",
  "mx",
  "my",
  "mt",
  "mr",
  "mb",
  "ml",
  "ms",
  "me",
  // size
  "width",
  "height",
  "minWidth",
  "maxWidth",
  "minHeight",
  "maxHeight",
  "inlineSize",
  "blockSize",
  "minInlineSize",
  "maxInlineSize",
  "minBlockSize",
  "maxBlockSize",
  "w",
  "h",
  "minW",
  "maxW",
  "minH",
  "maxH",
  "aspectRatio",
  "ratio",
  "size",
  // flex
  "flex",
  "flexDirection",
  "flexWrap",
  "flexGrow",
  "flexShrink",
  "flexBasis",
  "flexFlow",
  "direction",
  "wrap",
  "basis",
  "grow",
  "shrink",
  // grid
  "grid",
  "gridTemplate",
  "gridTemplateColumns",
  "gridTemplateRows",
  "gridTemplateAreas",
  "gridColumn",
  "gridColumnStart",
  "gridColumnEnd",
  "gridRow",
  "gridRowStart",
  "gridRowEnd",
  "gridArea",
  "gridAutoFlow",
  "gridAutoColumns",
  "gridAutoRows",
  "columns",
  "minChildWidth",
  "colSpan",
  "rowSpan",
  "colStart",
  "colEnd",
  "rowStart",
  "rowEnd",
  // alignment
  "align",
  "justify",
  "alignItems",
  "alignContent",
  "alignSelf",
  "justifyContent",
  "justifyItems",
  "justifySelf",
  "placeItems",
  "placeContent",
  "placeSelf",
  // order and overflow
  "order",
  "overflow",
  "overflowX",
  "overflowY",
  "overflowWrap",
];

/** Breakpoints and conditions wrap more style keys, and their insides are checked the same way */
const BREAKPOINTS = new Set([
  "base",
  "sm",
  "md",
  "lg",
  "xl",
  "2xl",
  "smOnly",
  "mdOnly",
  "lgOnly",
  "xlOnly",
]);
const isConditionKey = (key: string): boolean =>
  key.startsWith("_") ||
  key.startsWith("@") ||
  key.startsWith("&") ||
  BREAKPOINTS.has(key) ||
  /^(sm|md|lg|xl|2xl)(To|Down)/u.test(key);

const checkObject = (
  context: Context,
  object: ESTree.ObjectExpression,
  allowed: ReadonlySet<string>
): void => {
  for (const property of object.properties) {
    if (property.type !== "Property") {
      continue;
    }
    const key = keyNameOf(property);
    if (key === undefined) {
      continue;
    }
    if (isConditionKey(key)) {
      if (property.value.type === "ObjectExpression") {
        checkObject(context, property.value, allowed);
      }
      continue;
    }
    if (!allowed.has(key)) {
      context.report({
        node: property.key,
        messageId: "visual",
        data: { key },
      });
    }
  }
};

/**
 * Outside the design system, styles may only place things: layout and spacing.
 * Colors, borders, radii, shadows, typography and motion come from shared/ui components and recipes.
 *
 * Turn this rule on for the layers that use the design system (pages, widgets, features, entities)
 * through overrides in the lint config, and leave it off for shared/ui and the preset.
 */
export const noVisualStylesOutsideDesignSystem = defineRule({
  meta: {
    type: "problem",
    docs: {
      description:
        "Allow only layout and spacing styles outside the design system.",
    },
    messages: {
      visual:
        "{{key}} は見た目のスタイルです。ここでは配置と余白だけを書き、見た目は shared/ui の部品かレシピで決めてください（なければ shared/ui に足してください）。",
    },
    schema: [
      {
        type: "object",
        properties: {
          allowed: { type: "array", items: { type: "string" } },
          callees: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const callees = new Set(
      stringListOption(context, "callees", DEFAULT_CALLEES)
    );
    const allowed = new Set(
      stringListOption(context, "allowed", DEFAULT_ALLOWED)
    );

    return {
      CallExpression(node) {
        const callee = calleeNameOf(node.callee);
        if (callee === undefined || !callees.has(callee)) {
          return;
        }
        for (const argument of node.arguments) {
          if (argument.type === "ObjectExpression") {
            checkObject(context, argument, allowed);
          }
        }
      },
    };
  },
});
