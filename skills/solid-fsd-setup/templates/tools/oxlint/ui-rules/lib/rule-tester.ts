import { RuleTester } from "oxlint/plugins-dev";

/**
 * A RuleTester for TSX files, shared by the rule tests. The `unit` Vitest project turns on
 * globals, so RuleTester finds Vitest's `describe` and `it` by itself
 */
export const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { lang: "tsx" } },
});
