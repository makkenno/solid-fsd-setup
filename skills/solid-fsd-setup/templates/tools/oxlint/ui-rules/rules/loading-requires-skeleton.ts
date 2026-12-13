import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

import {
  attributeNameOf,
  jsxNameOf,
  stringListOption,
  stringOption,
} from "../lib/ast.ts";

/** Every element a fallback renders at its top level. A fragment is looked through. */
const topElementsOf = (
  node: ESTree.JSXElement | ESTree.JSXFragment
): ESTree.JSXElement[] => {
  if (node.type === "JSXElement") {
    return [node];
  }
  return node.children.flatMap((child) =>
    child.type === "JSXElement" || child.type === "JSXFragment"
      ? topElementsOf(child)
      : []
  );
};

/** The elements a `fallback` attribute renders, or none when its value is not JSX */
const fallbackElementsOf = (
  fallback: ESTree.JSXAttribute
): ESTree.JSXElement[] => {
  const value = fallback.value;
  const expression =
    value !== null && value.type === "JSXExpressionContainer"
      ? value.expression
      : value;
  const isJsx =
    expression !== null &&
    (expression.type === "JSXElement" || expression.type === "JSXFragment");
  return isJsx ? topElementsOf(expression) : [];
};

/**
 * `<Loading>` must have a `fallback`, and the fallback must render skeletons only.
 * Spinners, text and `null` leave the layout empty or jumpy while data loads.
 */
export const loadingRequiresSkeleton = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Require a skeleton fallback on loading boundaries." },
    messages: {
      missingFallback:
        "<{{component}}> には fallback を指定し、読み込み後と同じ大きさのスケルトンを表示してください。",
      notSkeleton:
        "<{{component}}> の fallback は、名前が {{pattern}} に一致するスケルトンの部品だけにしてください（スピナーや文字は使わない）。",
    },
    schema: [
      {
        type: "object",
        properties: {
          components: { type: "array", items: { type: "string" } },
          skeletonPattern: { type: "string" },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const components = new Set(
      stringListOption(context, "components", ["Loading"])
    );
    const pattern = stringOption(context, "skeletonPattern", "Skeleton$");
    const skeleton = new RegExp(pattern, "u");

    return {
      JSXOpeningElement(node) {
        const component = jsxNameOf(node.name);
        if (!components.has(component)) {
          return;
        }
        const fallback = node.attributes.find(
          (attribute): attribute is ESTree.JSXAttribute =>
            attribute.type === "JSXAttribute" &&
            attributeNameOf(attribute) === "fallback"
        );
        if (fallback === undefined) {
          context.report({
            node,
            messageId: "missingFallback",
            data: { component },
          });
          return;
        }
        const elements = fallbackElementsOf(fallback);
        const allSkeletons =
          elements.length > 0 &&
          elements.every((element) =>
            skeleton.test(jsxNameOf(element.openingElement.name))
          );
        if (!allSkeletons) {
          context.report({
            node: fallback,
            messageId: "notSkeleton",
            data: { component, pattern },
          });
        }
      },
    };
  },
});
