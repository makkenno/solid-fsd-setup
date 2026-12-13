export type Options = {
  readonly fail: boolean;
  readonly json: boolean;
  readonly layers: readonly string[];
  readonly minFiles: number;
  readonly minKeys: number;
  readonly minNodes: number;
  readonly root: string;
  readonly similarity: number;
};

export const parseOptions = (argv: readonly string[]): Options => {
  const value = (name: string): string | undefined => {
    const index = argv.indexOf(name);
    return index === -1 ? undefined : argv[index + 1];
  };
  const integer = (name: string, fallback: number): number => {
    const raw = value(name);
    const parsed = raw === undefined ? fallback : Number(raw);
    if (!Number.isInteger(parsed) || parsed < 1) {
      throw new Error(`${name} must be a positive integer`);
    }
    return parsed;
  };
  return {
    fail: argv.includes("--fail"),
    json: argv.includes("--json"),
    layers: (value("--layers") ?? "pages,widgets,features,entities")
      .split(",")
      .filter((layer) => layer !== ""),
    minFiles: integer("--min-files", 2),
    minKeys: integer("--min-keys", 2),
    minNodes: integer("--min-nodes", 3),
    root: value("--root") ?? "src",
    similarity: Number(value("--similarity") ?? "0.75"),
  };
};
