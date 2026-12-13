/**
 * Finds JSX blocks and Panda style objects that repeat across files.
 *
 * Usage:
 *   node scripts/find-similar-jsx.ts [options]
 *
 * Options:
 *   --root <dir>        source root (default: src)
 *   --layers <list>     comma-separated layers to scan (default: pages,widgets,features,entities)
 *   --min-nodes <n>     smallest JSX block to report, counted in elements (default: 3)
 *   --min-files <n>     report a block only when it appears in this many files (default: 2)
 *   --min-keys <n>      smallest style object to report, counted in properties (default: 2)
 *   --similarity <r>    how many property=value pairs two style objects must share to be
 *                       "similar", as shared / pairs of the smaller object (default: 0.75)
 *   --json              print JSON instead of Markdown
 *   --fail              exit with code 1 when anything is found (for CI or scheduled runs)
 *
 * Two kinds of findings:
 *   - JSX blocks: the same element tree (tags, prop names, styles, nested JSX) in several files.
 *     "exact" compares style values too; "shape" compares only the structure and style keys.
 *   - Style objects: the same css()/pattern object in several files, a sign that a recipe,
 *     a text style or a shared/ui component is missing. "exact" compares values too; "shape"
 *     finds objects with the same properties but different values (a recipe variant candidate).
 *     "similar" groups objects that share most of their property=value pairs, such as the same
 *     card style with one extra shadow.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { parseSync } from "oxc-parser";

type Options = {
  readonly fail: boolean;
  readonly json: boolean;
  readonly layers: readonly string[];
  readonly minFiles: number;
  readonly minKeys: number;
  readonly minNodes: number;
  readonly root: string;
  readonly similarity: number;
};

type StyleEntry = { readonly occurrence: Occurrence; readonly pairs: ReadonlySet<string>; readonly text: string };

type Occurrence = { readonly file: string; readonly line: number };

type Fingerprint = {
  readonly exact: string;
  readonly preview: string;
  readonly shape: string;
  readonly size: number;
};

type Group = {
  readonly kind: "exact" | "shape";
  readonly occurrences: Occurrence[];
  readonly preview: string;
  readonly size: number;
};

type StyleGroup = {
  readonly kind: "exact" | "shape" | "similar";
  readonly occurrences: Occurrence[];
  readonly style: string;
  readonly variants: Set<string>;
};

// oxc-parser returns an ESTree-compatible AST. Nodes are walked structurally.
type AstNode = { readonly type: string; readonly start: number; readonly [key: string]: unknown };

const STYLE_CALLEES = new Set(["css", "cx", "stack", "hstack", "vstack", "flex", "grid", "gridItem", "box", "center", "container", "wrap", "float", "bleed", "divider", "circle", "square", "aspectRatio", "spacer", "linkOverlay", "visuallyHidden"]);

const parseOptions = (argv: readonly string[]): Options => {
  const value = (name: string): string | undefined => {
    const index = argv.indexOf(name);
    return index === -1 ? undefined : argv[index + 1];
  };
  const number = (name: string, fallback: number): number => {
    const raw = value(name);
    const parsed = raw === undefined ? fallback : Number.parseInt(raw, 10);
    if (!Number.isInteger(parsed) || parsed < 1) {
      throw new Error(`${name} must be a positive integer`);
    }
    return parsed;
  };
  return {
    fail: argv.includes("--fail"),
    json: argv.includes("--json"),
    layers: (value("--layers") ?? "pages,widgets,features,entities").split(",").filter((layer) => layer !== ""),
    minFiles: number("--min-files", 2),
    minKeys: number("--min-keys", 2),
    minNodes: number("--min-nodes", 3),
    root: value("--root") ?? "src",
    similarity: Number.parseFloat(value("--similarity") ?? "0.75"),
  };
};

const isNode = (value: unknown): value is AstNode =>
  typeof value === "object" && value !== null && "type" in value && typeof value.type === "string";

/** The AST nodes in an array field, or an empty list when the field is missing. */
const nodesOf = (value: unknown): AstNode[] => (Array.isArray(value) ? value.filter(isNode) : []);

/** A single AST node field, or undefined. */
const nodeOf = (value: unknown): AstNode | undefined => (isNode(value) ? value : undefined);

/** The cooked text of a template literal part. */
const cookedOf = (quasi: AstNode): string => {
  const value: unknown = quasi["value"];
  return typeof value === "object" && value !== null && "cooked" in value && typeof value.cooked === "string" ? value.cooked : "";
};

const children = (node: AstNode): AstNode[] => {
  const result: AstNode[] = [];
  for (const [key, value] of Object.entries(node)) {
    if (key === "parent") {
      continue;
    }
    if (Array.isArray(value)) {
      for (const item of value) {
        if (isNode(item)) {
          result.push(item);
        }
      }
    } else if (isNode(value)) {
      result.push(value);
    }
  }
  return result;
};

const walk = (node: AstNode, visit: (node: AstNode) => void): void => {
  visit(node);
  for (const child of children(node)) {
    walk(child, visit);
  }
};

const listFiles = (directory: string): string[] => {
  let entries: string[];
  try {
    entries = readdirSync(directory);
  } catch {
    return [];
  }
  return entries.flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) {
      return listFiles(path);
    }
    const isSource = path.endsWith(".tsx");
    const isExcluded = /\.(test|stories|spec)\.tsx$/.test(path);
    return isSource && !isExcluded ? [path] : [];
  });
};

const lineOf = (code: string, offset: number): number => code.slice(0, offset).split("\n").length;

const nameOf = (node: unknown): string => {
  if (!isNode(node)) {
    return "?";
  }
  switch (node.type) {
    case "JSXIdentifier":
    case "Identifier":
      return String(node["name"]);
    case "JSXMemberExpression":
      return `${nameOf(node["object"])}.${nameOf(node["property"])}`;
    case "JSXNamespacedName":
      return `${nameOf(node["namespace"])}:${nameOf(node["name"])}`;
    default:
      return node.type;
  }
};

/** Static text for a literal-like value, or a placeholder for anything dynamic. */
const literalOf = (node: unknown): string => {
  if (!isNode(node)) {
    return "?";
  }
  if (node.type === "Literal") {
    return JSON.stringify(node["value"]);
  }
  if (node.type === "TemplateLiteral" && Array.isArray(node["expressions"]) && node["expressions"].length === 0) {
    return JSON.stringify(nodesOf(node["quasis"]).map(cookedOf).join(""));
  }
  if (node.type === "ObjectExpression") {
    return objectOf(node).exact;
  }
  return "{expr}";
};

/** A style object as sorted "key=value" pairs (exact) and sorted keys (shape). */
const objectOf = (node: AstNode): { exact: string; keys: number; pairs: string[]; shape: string } => {
  const pairs: string[] = [];
  const keys: string[] = [];
  for (const property of nodesOf(node["properties"])) {
    if (property.type !== "Property") {
      pairs.push("...spread");
      keys.push("...spread");
      continue;
    }
    const keyNode = nodeOf(property["key"]);
    const key = keyNode?.type === "Literal" ? String(keyNode["value"]) : nameOf(keyNode);
    pairs.push(`${key}=${literalOf(property["value"])}`);
    keys.push(key);
  }
  pairs.sort();
  keys.sort();
  return { exact: `{${pairs.join(",")}}`, keys: keys.length, pairs, shape: `{${keys.join(",")}}` };
};

/** Top-level `const name = css({...})` and similar, so `class={name}` can be resolved. */
const collectStyleConstants = (program: AstNode): Map<string, AstNode> => {
  const constants = new Map<string, AstNode>();
  walk(program, (node) => {
    if (node.type !== "VariableDeclarator") {
      return;
    }
    const init = node["init"];
    if (isNode(init) && init.type === "CallExpression" && STYLE_CALLEES.has(nameOf(init["callee"]))) {
      constants.set(nameOf(node["id"]), init);
    }
  });
  return constants;
};

const styleOf = (expression: AstNode, constants: Map<string, AstNode>): { exact: string; shape: string } | undefined => {
  const call = expression.type === "Identifier" ? constants.get(nameOf(expression)) : expression;
  if (call === undefined || call.type !== "CallExpression" || !STYLE_CALLEES.has(nameOf(call["callee"]))) {
    return undefined;
  }
  const args = nodesOf(call["arguments"]).map((argument) =>
    argument.type === "ObjectExpression" ? objectOf(argument) : { exact: "{expr}", keys: 0, pairs: [], shape: "{expr}" },
  );
  const callee = nameOf(call["callee"]);
  return {
    exact: `${callee}(${args.map((argument) => argument.exact).join(",")})`,
    shape: `${callee}(${args.map((argument) => argument.shape).join(",")})`,
  };
};

/** JSX elements found anywhere inside an expression, e.g. the render function of <For>. */
const jsxInside = (node: AstNode): AstNode[] => {
  if (node.type === "JSXElement" || node.type === "JSXFragment") {
    return [node];
  }
  return children(node).flatMap(jsxInside);
};

const fingerprintOf = (
  element: AstNode,
  constants: Map<string, AstNode>,
  record: (element: AstNode, fingerprint: Fingerprint) => void,
): Fingerprint => {
  const isFragment = element.type === "JSXFragment";
  const opening = nodeOf(element["openingElement"]);
  const tag = isFragment || opening === undefined ? "<>" : nameOf(opening["name"]);

  const exactProps: string[] = [];
  const shapeProps: string[] = [];
  const nested: Fingerprint[] = [];
  for (const attribute of isFragment || opening === undefined ? [] : nodesOf(opening["attributes"])) {
    if (attribute.type !== "JSXAttribute") {
      exactProps.push("...spread");
      shapeProps.push("...spread");
      continue;
    }
    const name = nameOf(attribute["name"]);
    const value = attribute["value"];
    let expression: AstNode | undefined;
    if (isNode(value) && value.type === "JSXExpressionContainer" && isNode(value["expression"])) {
      expression = value["expression"];
    }
    const style = expression === undefined ? undefined : styleOf(expression, constants);
    if (style !== undefined) {
      exactProps.push(`${name}=${style.exact}`);
      shapeProps.push(`${name}=${style.shape}`);
      continue;
    }
    // JSX passed through props (fallback={<Skeleton />}) counts as part of the block.
    if (expression !== undefined) {
      for (const inner of jsxInside(expression)) {
        nested.push(fingerprintOf(inner, constants, record));
      }
    }
    exactProps.push(isNode(value) && value.type === "Literal" ? `${name}=${literalOf(value)}` : name);
    shapeProps.push(name);
  }
  exactProps.sort();
  shapeProps.sort();

  for (const child of nodesOf(element["children"])) {
    if (child.type === "JSXElement" || child.type === "JSXFragment") {
      nested.push(fingerprintOf(child, constants, record));
    } else if (child.type === "JSXExpressionContainer" && isNode(child["expression"])) {
      for (const inner of jsxInside(child["expression"])) {
        nested.push(fingerprintOf(inner, constants, record));
      }
    }
    // Text and plain expressions are content, not structure, so they are left out.
  }

  const exact = `<${tag} ${exactProps.join(" ")}>${nested.map((item) => item.exact).join("")}</${tag}>`;
  const shape = `<${tag} ${shapeProps.join(" ")}>${nested.map((item) => item.shape).join("")}</${tag}>`;
  const preview = `<${tag}>${nested.length > 0 ? `…${nested.length}` : ""}`;
  const fingerprint: Fingerprint = {
    exact,
    preview: `${preview}${nested.map((item) => item.preview).join("")}`.slice(0, 120),
    shape,
    size: 1 + nested.reduce((total, item) => total + item.size, 0),
  };
  record(element, fingerprint);
  return fingerprint;
};

const hash = (text: string): string => createHash("sha1").update(text).digest("hex").slice(0, 12);

const run = (options: Options): void => {
  const files = options.layers.flatMap((layer) => listFiles(join(options.root, layer)));
  const blocks = new Map<string, { kind: "exact" | "shape"; occurrences: Occurrence[]; preview: string; size: number }>();
  const styles = new Map<string, StyleGroup>();
  const styleEntries: StyleEntry[] = [];
  const parents = new Map<string, Set<string>>();

  for (const file of files) {
    const code = readFileSync(file, "utf8");
    const parsed = parseSync(file, code);
    if (parsed.errors.length > 0) {
      process.stderr.write(`skip ${file}: ${parsed.errors[0]?.message ?? "parse error"}\n`);
      continue;
    }
    const program: unknown = parsed.program;
    if (!isNode(program)) {
      continue;
    }
    const constants = collectStyleConstants(program);
    const name = relative(process.cwd(), file);

    // Record every JSX block once per file (outermost first), keyed by exact and shape hashes.
    const seen = new Set<string>();
    const record = (element: AstNode, fingerprint: Fingerprint): void => {
      if (fingerprint.size < options.minNodes) {
        return;
      }
      for (const kind of ["exact", "shape"] as const) {
        const key = `${kind}:${hash(fingerprint[kind])}`;
        if (seen.has(key)) {
          continue;
        }
        seen.add(key);
        const group = blocks.get(key) ?? { kind, occurrences: [], preview: fingerprint.preview, size: fingerprint.size };
        group.occurrences.push({ file: name, line: lineOf(code, element.start) });
        blocks.set(key, group);
      }
    };
    walk(program, (node) => {
      const isRoot = (node.type === "JSXElement" || node.type === "JSXFragment") && !parents.has(`${name}:${node.start}`);
      if (!isRoot) {
        return;
      }
      fingerprintOf(node, constants, (element, fingerprint) => {
        parents.set(`${name}:${element.start}`, new Set());
        record(element, fingerprint);
      });
    });

    // Style objects anywhere in the file (inline or in constants).
    const seenStyles = new Set<string>();
    walk(program, (node) => {
      if (node.type !== "CallExpression" || !STYLE_CALLEES.has(nameOf(node["callee"]))) {
        return;
      }
      for (const argument of nodesOf(node["arguments"])) {
        if (argument.type !== "ObjectExpression") {
          continue;
        }
        const object = objectOf(argument);
        if (object.keys < options.minKeys) {
          continue;
        }
        const callee = nameOf(node["callee"]);
        styleEntries.push({
          occurrence: { file: name, line: lineOf(code, node.start) },
          pairs: new Set(object.pairs.map((pair) => `${callee}:${pair}`)),
          text: `${callee}${object.exact}`,
        });
        for (const kind of ["exact", "shape"] as const) {
          const style = `${callee}${object[kind]}`;
          const key = `${kind}:${style}`;
          if (seenStyles.has(key)) {
            continue;
          }
          seenStyles.add(key);
          const group = styles.get(key) ?? { kind, occurrences: [], style, variants: new Set<string>() };
          group.occurrences.push({ file: name, line: lineOf(code, node.start) });
          group.variants.add(object.exact);
          styles.set(key, group);
        }
      }
    });
  }

  const inEnoughFiles = (occurrences: readonly Occurrence[]): boolean =>
    new Set(occurrences.map((occurrence) => occurrence.file)).size >= options.minFiles;

  // Keep only the largest blocks: drop a block whose locations are all inside a reported larger block.
  const candidates = [...blocks.values()]
    .filter((group) => inEnoughFiles(group.occurrences))
    .sort((a, b) => b.size - a.size || (a.kind === "exact" ? -1 : 1));
  const reported: Group[] = [];
  const covered = new Set<string>();
  for (const group of candidates) {
    const keys = group.occurrences.map((occurrence) => `${occurrence.file}:${occurrence.line}`);
    if (keys.every((key) => covered.has(key))) {
      continue;
    }
    reported.push(group);
    for (const key of keys) {
      covered.add(key);
    }
  }
  // A "shape" group is only interesting when its values differ; otherwise the "exact" group covers it.
  const styleGroups = [...styles.values()]
    .filter((group) => inEnoughFiles(group.occurrences))
    .filter((group) => group.kind === "exact" || group.variants.size > 1)
    .sort((a, b) => (a.kind === b.kind ? b.occurrences.length - a.occurrences.length : a.kind === "exact" ? -1 : 1));

  // "similar": union objects from different files that share most of their property=value pairs.
  const leader = styleEntries.map((_, index) => index);
  const find = (index: number): number => {
    let current = index;
    while (leader[current] !== current) {
      current = leader[current] ?? current;
    }
    return current;
  };
  for (let a = 0; a < styleEntries.length; a += 1) {
    for (let b = a + 1; b < styleEntries.length; b += 1) {
      const left = styleEntries[a];
      const right = styleEntries[b];
      if (left === undefined || right === undefined || left.occurrence.file === right.occurrence.file || left.text === right.text) {
        continue;
      }
      const shared = [...left.pairs].filter((pair) => right.pairs.has(pair)).length;
      // Compare against the smaller object, so "the same card plus a shadow" still matches.
      const smaller = Math.min(left.pairs.size, right.pairs.size);
      if (shared >= Math.max(options.minKeys, 3) && shared / smaller >= options.similarity) {
        leader[find(a)] = find(b);
      }
    }
  }
  const clusters = new Map<number, StyleEntry[]>();
  styleEntries.forEach((entry, index) => {
    const root = find(index);
    clusters.set(root, [...(clusters.get(root) ?? []), entry]);
  });
  for (const members of clusters.values()) {
    const texts = new Set(members.map((member) => member.text));
    const occurrences = members.map((member) => member.occurrence);
    if (texts.size > 1 && inEnoughFiles(occurrences)) {
      const common = [...(members[0]?.pairs ?? [])].filter((pair) => members.every((member) => member.pairs.has(pair)));
      styleGroups.push({ kind: "similar", occurrences, style: `shared: ${common.sort().join(", ")}`, variants: texts });
    }
  }
  const found = reported.length + styleGroups.length;

  if (options.json) {
    const serializable = styleGroups.map((group) => ({ ...group, variants: [...group.variants] }));
    process.stdout.write(`${JSON.stringify({ blocks: reported, files: files.length, styles: serializable }, null, 2)}\n`);
    process.exitCode = options.fail && found > 0 ? 1 : 0;
    return;
  }

  const lines: string[] = [`# Similar JSX report`, ``, `Scanned ${files.length} files in ${options.layers.join(", ")}.`, ``];
  lines.push(`## JSX blocks in ${options.minFiles}+ files (${reported.length})`, ``);
  for (const group of reported) {
    const label = group.kind === "exact" ? "same structure and styles" : "same structure, different style values";
    lines.push(`- **${group.size} elements**, ${label}: \`${group.preview}\``);
    for (const occurrence of group.occurrences) {
      lines.push(`  - ${occurrence.file}:${occurrence.line}`);
    }
  }
  lines.push(``, `## Style objects in ${options.minFiles}+ files (${styleGroups.length})`, ``);
  for (const group of styleGroups) {
    const labels = {
      exact: "same values",
      shape: `same properties, ${group.variants.size} value sets`,
      similar: `similar, ${group.variants.size} variants`,
    };
    const label = labels[group.kind];
    lines.push(`- ${label}: \`${group.style}\``);
    for (const occurrence of group.occurrences) {
      lines.push(`  - ${occurrence.file}:${occurrence.line}`);
    }
  }
  process.stdout.write(`${lines.join("\n")}\n`);
  process.exitCode = options.fail && found > 0 ? 1 : 0;
};

run(parseOptions(process.argv.slice(2)));
