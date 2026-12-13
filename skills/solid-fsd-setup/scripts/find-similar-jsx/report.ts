import type { Occurrence } from "./collect.ts";
import type { Findings } from "./group.ts";
import type { Options } from "./options.ts";

const locations = (occurrences: readonly Occurrence[]): string[] =>
  occurrences.map((occurrence) => `  - ${occurrence.file}:${occurrence.line}`);

export const jsonReport = (findings: Findings, files: number): string => {
  const styles = findings.styles.map((group) => ({
    ...group,
    variants: [...group.variants],
  }));
  return `${JSON.stringify({ blocks: findings.blocks, files, styles }, null, 2)}\n`;
};

export const markdownReport = (
  findings: Findings,
  files: number,
  options: Options
): string => {
  const blockLines = findings.blocks.flatMap((group) => {
    const label =
      group.kind === "exact"
        ? "same structure and styles"
        : "same structure, different style values";
    return [
      `- **${group.size} elements**, ${label}: \`${group.preview}\``,
      ...locations(group.occurrences),
    ];
  });
  const styleLines = findings.styles.flatMap((group) => {
    const labels = {
      exact: "same values",
      shape: `same properties, ${group.variants.size} value sets`,
      similar: `similar, ${group.variants.size} variants`,
    };
    return [
      `- ${labels[group.kind]}: \`${group.style}\``,
      ...locations(group.occurrences),
    ];
  });
  const lines = [
    `# Similar JSX report`,
    ``,
    `Scanned ${files} files in ${options.layers.join(", ")}.`,
    ``,
    `## JSX blocks in ${options.minFiles}+ files (${findings.blocks.length})`,
    ``,
    ...blockLines,
    ``,
    `## Style objects in ${options.minFiles}+ files (${findings.styles.length})`,
    ``,
    ...styleLines,
  ];
  return `${lines.join("\n")}\n`;
};
