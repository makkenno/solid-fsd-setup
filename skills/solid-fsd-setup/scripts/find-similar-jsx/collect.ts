import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import { parseSync } from "oxc-parser";

import {
  isNode,
  isStyleCall,
  lineOf,
  nameOf,
  nodeOf,
  nodesOf,
  objectOf,
  walk,
} from "./ast.ts";
import type { AstNode } from "./ast.ts";
import { collectStyleConstants, fingerprintOf } from "./fingerprint.ts";
import type { Fingerprint } from "./fingerprint.ts";
import type { Options } from "./options.ts";

export type Occurrence = { readonly file: string; readonly line: number };

export type BlockGroup = {
  readonly kind: "exact" | "shape";
  readonly occurrences: Occurrence[];
  readonly preview: string;
  readonly size: number;
};

export type StyleGroup = {
  readonly kind: "exact" | "shape" | "similar";
  readonly occurrences: Occurrence[];
  readonly style: string;
  readonly variants: Set<string>;
};

export type StyleEntry = {
  readonly occurrence: Occurrence;
  readonly pairs: ReadonlySet<string>;
  readonly text: string;
};

/** Everything found in the scanned files, before grouping */
export type Collected = {
  readonly blocks: Map<string, BlockGroup>;
  readonly styleEntries: StyleEntry[];
  readonly styles: Map<string, StyleGroup>;
};

type SourceFile = {
  readonly code: string;
  readonly name: string;
  readonly program: AstNode;
};

const KINDS = ["exact", "shape"] as const;

const hash = (text: string): string =>
  createHash("sha1").update(text).digest("hex").slice(0, 12);

const readDirectory = (directory: string): string[] => {
  try {
    return readdirSync(directory);
  } catch {
    return [];
  }
};

export const listFiles = (directory: string): string[] => {
  const entries = readDirectory(directory);
  return entries.flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) {
      return listFiles(path);
    }
    const isSource = path.endsWith(".tsx");
    const isExcluded = /\.(test|stories|spec)\.tsx$/u.test(path);
    return isSource && !isExcluded ? [path] : [];
  });
};

const readSource = (file: string): SourceFile | undefined => {
  const code = readFileSync(file, "utf8");
  const parsed = parseSync(file, code);
  if (parsed.errors.length > 0) {
    process.stderr.write(
      `skip ${file}: ${parsed.errors[0]?.message ?? "parse error"}\n`
    );
    return undefined;
  }
  const program: unknown = parsed.program;
  return isNode(program)
    ? { code, name: relative(process.cwd(), file), program }
    : undefined;
};

/** Records every JSX block once per file (outermost first), keyed by exact and shape hashes */
const collectBlocks = (
  source: SourceFile,
  options: Options,
  blocks: Map<string, BlockGroup>,
  parents: Set<string>
): void => {
  const seen = new Set<string>();
  const record = (element: AstNode, fingerprint: Fingerprint): void => {
    parents.add(`${source.name}:${element.start}`);
    if (fingerprint.size < options.minNodes) {
      return;
    }
    for (const kind of KINDS) {
      const key = `${kind}:${hash(fingerprint[kind])}`;
      if (!seen.has(key)) {
        seen.add(key);
        const group = blocks.get(key) ?? {
          kind,
          occurrences: [],
          preview: fingerprint.preview,
          size: fingerprint.size,
        };
        group.occurrences.push({
          file: source.name,
          line: lineOf(source.code, element.start),
        });
        blocks.set(key, group);
      }
    }
  };
  const constants = collectStyleConstants(source.program);
  walk(source.program, (node) => {
    const isJsx = node.type === "JSXElement" || node.type === "JSXFragment";
    if (isJsx && !parents.has(`${source.name}:${node.start}`)) {
      fingerprintOf(node, constants, record);
    }
  });
};

const addStyle = (
  styles: Map<string, StyleGroup>,
  seen: Set<string>,
  style: {
    readonly exact: string;
    readonly kind: "exact" | "shape";
    readonly text: string;
  },
  occurrence: Occurrence
): void => {
  const key = `${style.kind}:${style.text}`;
  if (seen.has(key)) {
    return;
  }
  seen.add(key);
  const group = styles.get(key) ?? {
    kind: style.kind,
    occurrences: [],
    style: style.text,
    variants: new Set<string>(),
  };
  group.occurrences.push(occurrence);
  group.variants.add(style.exact);
  styles.set(key, group);
};

/** Style objects anywhere in the file (inline or in constants) */
const collectStyles = (
  source: SourceFile,
  options: Options,
  collected: Collected
): void => {
  const seen = new Set<string>();
  walk(source.program, (node) => {
    if (!isStyleCall(node)) {
      return;
    }
    const callee = nameOf(nodeOf(node, "callee"));
    const occurrence = {
      file: source.name,
      line: lineOf(source.code, node.start),
    };
    for (const argument of nodesOf(node, "arguments")) {
      const object =
        argument.type === "ObjectExpression" ? objectOf(argument) : undefined;
      if (object !== undefined && object.keys >= options.minKeys) {
        collected.styleEntries.push({
          occurrence,
          pairs: new Set(object.pairs.map((pair) => `${callee}:${pair}`)),
          text: `${callee}${object.exact}`,
        });
        for (const kind of KINDS) {
          addStyle(
            collected.styles,
            seen,
            { exact: object.exact, kind, text: `${callee}${object[kind]}` },
            occurrence
          );
        }
      }
    }
  });
};

export const collect = (
  files: readonly string[],
  options: Options
): Collected => {
  const collected: Collected = {
    blocks: new Map(),
    styleEntries: [],
    styles: new Map(),
  };
  const parents = new Set<string>();
  for (const file of files) {
    const source = readSource(file);
    if (source !== undefined) {
      collectBlocks(source, options, collected.blocks, parents);
      collectStyles(source, options, collected);
    }
  }
  return collected;
};
