/**
 * Finds JSX blocks and Panda style objects that repeat across files.
 * From the solid-fsd-setup skill. Copy this file and the find-similar-jsx/ folder next to it.
 *
 * Usage: node scripts/find-similar-jsx.ts [options]
 */

/**
 * Options:
 *   --root <dir>        source root (default: src)
 *   --layers <list>     comma-separated layers to scan (default: pages,widgets,features,entities)
 *   --min-nodes <n>     smallest JSX block to report, counted in elements (default: 3)
 *   --min-files <n>     report a block only when it appears in this many files (default: 2)
 */

/**
 *   --min-keys <n>      smallest style object to report, counted in properties (default: 2)
 *   --similarity <r>    share of property=value pairs two style objects need to be "similar",
 *                       counted against the smaller object (default: 0.75)
 *   --json              print JSON instead of Markdown
 *   --fail              exit with code 1 when anything is found (for CI or scheduled runs)
 */

/**
 * JSX blocks: the same element tree (tags, prop names, styles, nested JSX) in several files.
 * "exact" compares style values too, and "shape" compares only the structure and style keys.
 */

/**
 * Style objects: the same css()/pattern object in several files, a sign that a recipe, a text
 * style or a shared/ui component is missing. "exact" compares values too, "shape" finds the same
 * properties with different values (a recipe variant candidate), and "similar" groups objects that
 * share most of their property=value pairs, such as the same card style with one extra shadow.
 */
import { join } from "node:path";

import { collect, listFiles } from "./find-similar-jsx/collect.ts";
import { groupFindings } from "./find-similar-jsx/group.ts";
import { parseOptions } from "./find-similar-jsx/options.ts";
import { jsonReport, markdownReport } from "./find-similar-jsx/report.ts";

const options = parseOptions(process.argv.slice(2));
const files = options.layers.flatMap((layer) =>
  listFiles(join(options.root, layer))
);
const findings = groupFindings(collect(files, options), options);
const found = findings.blocks.length + findings.styles.length;

process.stdout.write(
  options.json
    ? jsonReport(findings, files.length)
    : markdownReport(findings, files.length, options)
);
process.exitCode = options.fail && found > 0 ? 1 : 0;
