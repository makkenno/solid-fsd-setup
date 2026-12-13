import {
  childrenOf,
  isStyleCall,
  literalOf,
  nameOf,
  nodeOf,
  nodesOf,
  objectOf,
  walk,
} from "./ast.ts";
import type { AstNode } from "./ast.ts";

/** One JSX block, compared with style values (exact) and without them (shape) */
export type Fingerprint = {
  readonly exact: string;
  readonly preview: string;
  readonly shape: string;
  readonly size: number;
};

/** Called for every JSX element with its fingerprint, innermost first */
export type Recorder = (element: AstNode, fingerprint: Fingerprint) => void;

type Style = { readonly exact: string; readonly shape: string };

/** Top-level `const name = css({...})` and similar, so `class={name}` can be resolved */
export const collectStyleConstants = (
  program: AstNode
): ReadonlyMap<string, AstNode> => {
  const constants = new Map<string, AstNode>();
  walk(program, (node) => {
    const init = nodeOf(node, "init");
    if (node.type === "VariableDeclarator" && isStyleCall(init)) {
      constants.set(nameOf(nodeOf(node, "id")), init);
    }
  });
  return constants;
};

const styleOf = (
  expression: AstNode,
  constants: ReadonlyMap<string, AstNode>
): Style | undefined => {
  const call =
    expression.type === "Identifier"
      ? constants.get(nameOf(expression))
      : expression;
  if (!isStyleCall(call)) {
    return undefined;
  }
  const args = nodesOf(call, "arguments").map((argument) =>
    argument.type === "ObjectExpression"
      ? objectOf(argument)
      : { exact: "{expr}", shape: "{expr}" }
  );
  const callee = nameOf(nodeOf(call, "callee"));
  return {
    exact: `${callee}(${args.map((argument) => argument.exact).join(",")})`,
    shape: `${callee}(${args.map((argument) => argument.shape).join(",")})`,
  };
};

/** JSX elements found anywhere inside an expression, such as the render function of <For> */
const jsxInside = (node: AstNode): AstNode[] =>
  node.type === "JSXElement" || node.type === "JSXFragment"
    ? [node]
    : childrenOf(node).flatMap((child) => jsxInside(child));

type Props = {
  readonly exact: string[];
  readonly nested: AstNode[];
  readonly shape: string[];
};

const expressionOf = (value: AstNode | undefined): AstNode | undefined =>
  value?.type === "JSXExpressionContainer"
    ? nodeOf(value, "expression")
    : undefined;

/** Adds one attribute to the props, and the JSX it passes (fallback={<Skeleton />}) to `nested` */
const addAttribute = (
  props: Props,
  attribute: AstNode,
  constants: ReadonlyMap<string, AstNode>
): void => {
  if (attribute.type !== "JSXAttribute") {
    props.exact.push("...spread");
    props.shape.push("...spread");
    return;
  }
  const name = nameOf(nodeOf(attribute, "name"));
  const value = nodeOf(attribute, "value");
  const expression = expressionOf(value);
  const style =
    expression === undefined ? undefined : styleOf(expression, constants);
  if (style !== undefined) {
    props.exact.push(`${name}=${style.exact}`);
    props.shape.push(`${name}=${style.shape}`);
    return;
  }
  if (expression !== undefined) {
    props.nested.push(...jsxInside(expression));
  }
  props.exact.push(
    value?.type === "Literal" ? `${name}=${literalOf(value)}` : name
  );
  props.shape.push(name);
};

/** The JSX children of an element. Text and plain expressions are content, so they are left out */
const childElementsOf = (element: AstNode): AstNode[] =>
  nodesOf(element, "children").flatMap((child) => {
    if (child.type === "JSXElement" || child.type === "JSXFragment") {
      return [child];
    }
    const expression = expressionOf(child);
    return expression === undefined ? [] : jsxInside(expression);
  });

export const fingerprintOf = (
  element: AstNode,
  constants: ReadonlyMap<string, AstNode>,
  record: Recorder
): Fingerprint => {
  const opening =
    element.type === "JSXFragment"
      ? undefined
      : nodeOf(element, "openingElement");
  const tag = opening === undefined ? "<>" : nameOf(nodeOf(opening, "name"));
  const props: Props = { exact: [], nested: [], shape: [] };
  for (const attribute of opening === undefined
    ? []
    : nodesOf(opening, "attributes")) {
    addAttribute(props, attribute, constants);
  }
  const nested = [...props.nested, ...childElementsOf(element)].map((inner) =>
    fingerprintOf(inner, constants, record)
  );
  const exactProps = props.exact.toSorted().join(" ");
  const shapeProps = props.shape.toSorted().join(" ");
  const preview = `<${tag}>${nested.length > 0 ? `…${nested.length}` : ""}`;
  const fingerprint: Fingerprint = {
    exact: `<${tag} ${exactProps}>${nested.map((item) => item.exact).join("")}</${tag}>`,
    preview: `${preview}${nested.map((item) => item.preview).join("")}`.slice(
      0,
      120
    ),
    shape: `<${tag} ${shapeProps}>${nested.map((item) => item.shape).join("")}</${tag}>`,
    size: 1 + nested.reduce((total, item) => total + item.size, 0),
  };
  record(element, fingerprint);
  return fingerprint;
};
