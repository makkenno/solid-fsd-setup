import type {
  BlockGroup,
  Collected,
  Occurrence,
  StyleEntry,
  StyleGroup,
} from "./collect.ts";
import type { Options } from "./options.ts";

/** The groups to report */
export type Findings = {
  readonly blocks: readonly BlockGroup[];
  readonly styles: readonly StyleGroup[];
};

const inEnoughFiles = (
  occurrences: readonly Occurrence[],
  options: Options
): boolean =>
  new Set(occurrences.map((occurrence) => occurrence.file)).size >=
  options.minFiles;

const kindOrder = (kind: StyleGroup["kind"]): number =>
  kind === "exact" ? 0 : 1;

/** Keeps only the largest blocks: a block whose locations all sit in a reported larger block is dropped */
const largestBlocks = (
  collected: Collected,
  options: Options
): BlockGroup[] => {
  const candidates = [...collected.blocks.values()]
    .filter((group) => inEnoughFiles(group.occurrences, options))
    .toSorted((a, b) => b.size - a.size || (a.kind === "exact" ? -1 : 1));
  const reported: BlockGroup[] = [];
  const covered = new Set<string>();
  for (const group of candidates) {
    const keys = group.occurrences.map(
      (occurrence) => `${occurrence.file}:${occurrence.line}`
    );
    if (!keys.every((key) => covered.has(key))) {
      reported.push(group);
      for (const key of keys) {
        covered.add(key);
      }
    }
  }
  return reported;
};

/** Whether two style objects from different files share most of their property=value pairs */
const areSimilar = (
  left: StyleEntry,
  right: StyleEntry,
  options: Options
): boolean => {
  if (
    left.occurrence.file === right.occurrence.file ||
    left.text === right.text
  ) {
    return false;
  }
  const shared = [...left.pairs].filter((pair) => right.pairs.has(pair)).length;
  const smaller = Math.min(left.pairs.size, right.pairs.size);
  return (
    shared >= Math.max(options.minKeys, 3) &&
    shared / smaller >= options.similarity
  );
};

/** Unions the style entries that are similar, and returns the members of each cluster */
const clustersOf = (
  entries: readonly StyleEntry[],
  options: Options
): StyleEntry[][] => {
  const leader = entries.map((_, index) => index);
  const find = (index: number): number => {
    let current = index;
    while (leader[current] !== current) {
      current = leader[current] ?? current;
    }
    return current;
  };
  entries.forEach((left, a) => {
    entries.slice(a + 1).forEach((right, offset) => {
      if (areSimilar(left, right, options)) {
        leader[find(a)] = find(a + 1 + offset);
      }
    });
  });
  const clusters = new Map<number, StyleEntry[]>();
  entries.forEach((entry, index) => {
    const root = find(index);
    clusters.set(root, [...(clusters.get(root) ?? []), entry]);
  });
  return [...clusters.values()];
};

/** "similar" groups: objects in different files that share most of their pairs */
const similarStyles = (collected: Collected, options: Options): StyleGroup[] =>
  clustersOf(collected.styleEntries, options).flatMap((members) => {
    const texts = new Set(members.map((member) => member.text));
    const occurrences = members.map((member) => member.occurrence);
    if (texts.size <= 1 || !inEnoughFiles(occurrences, options)) {
      return [];
    }
    const common = [...(members[0]?.pairs ?? [])].filter((pair) =>
      members.every((member) => member.pairs.has(pair))
    );
    return [
      {
        kind: "similar",
        occurrences,
        style: `shared: ${common.toSorted().join(", ")}`,
        variants: texts,
      },
    ];
  });

export const groupFindings = (
  collected: Collected,
  options: Options
): Findings => {
  // A "shape" group matters only when its values differ, because the "exact" group covers the rest
  const styles = [...collected.styles.values()]
    .filter((group) => inEnoughFiles(group.occurrences, options))
    .filter((group) => group.kind === "exact" || group.variants.size > 1)
    .toSorted((a, b) =>
      a.kind === b.kind
        ? b.occurrences.length - a.occurrences.length
        : kindOrder(a.kind) - kindOrder(b.kind)
    );
  return {
    blocks: largestBlocks(collected, options),
    styles: [...styles, ...similarStyles(collected, options)],
  };
};
