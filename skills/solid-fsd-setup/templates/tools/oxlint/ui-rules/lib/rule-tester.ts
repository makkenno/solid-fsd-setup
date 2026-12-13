import { RuleTester } from "oxlint/plugins-dev";
import { describe, it } from "vitest";

// Run RuleTester cases as Vitest tests.
RuleTester.describe = describe;
RuleTester.it = it;

/** A RuleTester for TSX files, shared by the rule tests. */
export const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { lang: "tsx" } },
});
