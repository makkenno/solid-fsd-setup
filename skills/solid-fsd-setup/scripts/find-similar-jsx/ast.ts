/**
 * Walks the ESTree-compatible AST that oxc-parser returns. Nodes are read structurally,
 * one named field at a time
 */
export type AstNode = { readonly start: number; readonly type: string };

/** Panda's css() and the patterns that take a style object */
const STYLE_CALLEES: ReadonlySet<string> = new Set([
  "css",
  "cx",
  "stack",
  "hstack",
  "vstack",
  "flex",
  "grid",
  "gridItem",
  "box",
  "center",
  "container",
  "wrap",
  "float",
  "bleed",
  "divider",
  "circle",
  "square",
  "aspectRatio",
  "spacer",
  "linkOverlay",
  "visuallyHidden",
]);

export const isNode = (value: unknown): value is AstNode =>
  typeof value === "object" &&
  value !== null &&
  "type" in value &&
  typeof value.type === "string" &&
  "start" in value &&
  typeof value.start === "number";

const fieldOf = (node: object, key: string): [string, unknown] | undefined =>
  Object.entries(node).find(([name]) => name === key);

/** A single AST node field, or undefined */
export const nodeOf = (node: AstNode, key: string): AstNode | undefined => {
  const value = fieldOf(node, key)?.[1];
  return isNode(value) ? value : undefined;
};

/** The AST nodes in an array field, or an empty list when the field is missing */
export const nodesOf = (node: AstNode, key: string): AstNode[] => {
  const value = fieldOf(node, key)?.[1];
  return Array.isArray(value)
    ? value.filter((item): item is AstNode => isNode(item))
    : [];
};

/** A field's value as JSON text, for literal values */
const jsonOf = (node: AstNode, key: string): string =>
  JSON.stringify(fieldOf(node, key)?.[1]) ?? "undefined";

/** A field's value as plain text, for names and literal keys */
const textOf = (node: AstNode, key: string): string =>
  String(fieldOf(node, key)?.[1]);

/** The cooked text of a template literal part */
const cookedOf = (quasi: AstNode): string => {
  const value = fieldOf(quasi, "value")?.[1];
  if (typeof value !== "object" || value === null) {
    return "";
  }
  const cooked = fieldOf(value, "cooked")?.[1];
  return typeof cooked === "string" ? cooked : "";
};

export const childrenOf = (node: AstNode): AstNode[] =>
  Object.entries(node).flatMap(([key, value]: [string, unknown]) => {
    if (key === "parent") {
      return [];
    }
    if (Array.isArray(value)) {
      return value.filter((item): item is AstNode => isNode(item));
    }
    return isNode(value) ? [value] : [];
  });

export const walk = (node: AstNode, visit: (node: AstNode) => void): void => {
  visit(node);
  for (const child of childrenOf(node)) {
    walk(child, visit);
  }
};

export const lineOf = (code: string, offset: number): number =>
  code.slice(0, offset).split("\n").length;

export const nameOf = (node: AstNode | undefined): string => {
  if (node === undefined) {
    return "?";
  }
  switch (node.type) {
    case "JSXIdentifier":
    case "Identifier": {
      return textOf(node, "name");
    }
    case "JSXMemberExpression": {
      return `${nameOf(nodeOf(node, "object"))}.${nameOf(nodeOf(node, "property"))}`;
    }
    case "JSXNamespacedName": {
      return `${nameOf(nodeOf(node, "namespace"))}:${nameOf(nodeOf(node, "name"))}`;
    }
    default: {
      return node.type;
    }
  }
};

export type StyleObject = {
  readonly exact: string;
  readonly keys: number;
  readonly pairs: readonly string[];
  readonly shape: string;
};

/** Static text for a literal-like value, or a placeholder for anything dynamic */
export const literalOf = (node: AstNode | undefined): string => {
  if (node === undefined) {
    return "?";
  }
  if (node.type === "Literal") {
    return jsonOf(node, "value");
  }
  if (
    node.type === "TemplateLiteral" &&
    nodesOf(node, "expressions").length === 0
  ) {
    const text = nodesOf(node, "quasis")
      .map((quasi) => cookedOf(quasi))
      .join("");
    return JSON.stringify(text);
  }
  if (node.type === "ObjectExpression") {
    return objectOf(node).exact;
  }
  return "{expr}";
};

/** A style object as sorted "key=value" pairs (exact) and sorted keys (shape) */
export const objectOf = (node: AstNode): StyleObject => {
  const pairs: string[] = [];
  const keys: string[] = [];
  for (const property of nodesOf(node, "properties")) {
    if (property.type === "Property") {
      const keyNode = nodeOf(property, "key");
      const key =
        keyNode?.type === "Literal"
          ? textOf(keyNode, "value")
          : nameOf(keyNode);
      pairs.push(`${key}=${literalOf(nodeOf(property, "value"))}`);
      keys.push(key);
    } else {
      pairs.push("...spread");
      keys.push("...spread");
    }
  }
  const sortedPairs = pairs.toSorted();
  const sortedKeys = keys.toSorted();
  return {
    exact: `{${sortedPairs.join(",")}}`,
    keys: sortedKeys.length,
    pairs: sortedPairs,
    shape: `{${sortedKeys.join(",")}}`,
  };
};

/** Whether a node calls css() or one of the patterns */
export const isStyleCall = (node: AstNode | undefined): node is AstNode =>
  node !== undefined &&
  node.type === "CallExpression" &&
  STYLE_CALLEES.has(nameOf(nodeOf(node, "callee")));
