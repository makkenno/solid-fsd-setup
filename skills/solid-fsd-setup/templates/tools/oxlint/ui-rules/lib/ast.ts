import type { Context, ESTree } from "@oxlint/plugins";

type Node = ESTree.Node;

/** The name of a JSX tag: `Dialog`, `Dialog.Root`, `svg:path` */
export const jsxNameOf = (
  name: ESTree.JSXElementName | ESTree.JSXMemberExpressionObject
): string => {
  switch (name.type) {
    case "JSXIdentifier":
      return name.name;
    case "JSXMemberExpression":
      return `${jsxNameOf(name.object)}.${name.property.name}`;
    case "JSXNamespacedName":
      return `${name.namespace.name}:${name.name.name}`;
    default:
      return "this";
  }
};

/** The first segment of a JSX tag name: `Dialog.Root` → `Dialog` */
export const jsxBaseNameOf = (name: ESTree.JSXElementName): string =>
  jsxNameOf(name).split(".")[0] ?? "";

/** The name of a JSX attribute, including Solid's namespaced form `on:click` */
export const attributeNameOf = (attribute: ESTree.JSXAttribute): string =>
  attribute.name.type === "JSXNamespacedName"
    ? `${attribute.name.namespace.name}:${attribute.name.name.name}`
    : attribute.name.name;

/** The name of an object property key, for identifiers and string literals */
export const keyNameOf = (property: {
  readonly computed: boolean;
  readonly key: Node;
}): string | undefined => {
  if (property.computed) {
    return undefined;
  }
  if (property.key.type === "Identifier") {
    return property.key.name;
  }
  if (
    property.key.type === "Literal" &&
    typeof property.key.value === "string"
  ) {
    return property.key.value;
  }
  return undefined;
};

/** The name of a called function: `css(...)` → `css`, `styled.div(...)` → `styled.div` */
export const calleeNameOf = (callee: ESTree.Expression): string | undefined => {
  if (callee.type === "Identifier") {
    return callee.name;
  }
  if (
    callee.type === "MemberExpression" &&
    !callee.computed &&
    callee.property.type === "Identifier"
  ) {
    const object = calleeNameOf(callee.object);
    return object === undefined
      ? undefined
      : `${object}.${callee.property.name}`;
  }
  return undefined;
};

const isFunction = (node: Node): boolean =>
  node.type === "ArrowFunctionExpression" ||
  node.type === "FunctionExpression" ||
  node.type === "FunctionDeclaration";

/**
 * Walks up from a node to the component it belongs to. Render functions passed as JSX children
 * (`<For>{(item) => …}</For>`, `<Show>{(value) => …}</Show>`) are walked through, because they are
 * still part of the same JSX tree. Any other function stops the walk.
 */
export const jsxAncestorsOf = (node: Node): Node[] => {
  const ancestors: Node[] = [];
  let current: Node | null = node.parent;
  while (current !== null && current.type !== "Program") {
    if (isFunction(current)) {
      const container = current.parent;
      const isRenderFunction =
        container !== null && container.type === "JSXExpressionContainer";
      if (!isRenderFunction) {
        break;
      }
    }
    ancestors.push(current);
    current = current.parent;
  }
  return ancestors;
};

/** The strings under `key` in the rule's first option object, or undefined when it has none */
const optionStrings = (
  context: Context,
  key: string
): readonly string[] | string | undefined => {
  const first: unknown = context.options[0];
  if (typeof first !== "object" || first === null || Array.isArray(first)) {
    return undefined;
  }
  const value: unknown = Object.entries(first).find(
    ([name]) => name === key
  )?.[1];
  if (typeof value === "string") {
    return value;
  }
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : undefined;
};

/** A string list from the rule's first option object, or the fallback */
export const stringListOption = (
  context: Context,
  key: string,
  fallback: readonly string[]
): readonly string[] => {
  const value = optionStrings(context, key);
  return Array.isArray(value) ? value : fallback;
};

/** A string from the rule's first option object, or the fallback */
export const stringOption = (
  context: Context,
  key: string,
  fallback: string
): string => {
  const value = optionStrings(context, key);
  return typeof value === "string" ? value : fallback;
};
