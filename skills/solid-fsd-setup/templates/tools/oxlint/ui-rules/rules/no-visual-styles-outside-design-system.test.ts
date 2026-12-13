import { ruleTester } from "../lib/rule-tester.ts";
import { noVisualStylesOutsideDesignSystem } from "./no-visual-styles-outside-design-system.ts";

ruleTester.run(
  "no-visual-styles-outside-design-system",
  noVisualStylesOutsideDesignSystem,
  {
    valid: [
      {
        code: 'const a = stack({ gap: "4", marginInline: "auto", maxWidth: "content", padding: "6" });',
      },
      {
        code: 'const a = css({ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "2" });',
      },
      {
        code: 'const a = css({ md: { flexDirection: "row" }, base: { flexDirection: "column" } });',
      },
      { code: 'const a = css({ _hover: { gap: "2" } });' },
      {
        code: 'const a = flex({ align: "center", justify: "space-between", wrap: "wrap" });',
      },
      {
        code: 'const a = grid({ columns: 3, gap: "4", minChildWidth: "40" });',
      },
      // Not a style function
      { code: 'const a = format({ color: "red" });' },
      {
        code: 'const a = css({ "--progress": value, [key]: "x" });',
        options: [{ allowed: ["--progress"] }],
      },
    ],
    invalid: [
      {
        code: 'const a = css({ color: "fg.muted", fontSize: "sm" });',
        errors: [{ messageId: "visual" }, { messageId: "visual" }],
      },
      {
        code: 'const a = css({ bg: "bg.surface", borderRadius: "md", padding: "4" });',
        errors: [
          { messageId: "visual", data: { key: "bg" } },
          { messageId: "visual", data: { key: "borderRadius" } },
        ],
      },
      {
        code: 'const a = stack({ gap: "2", boxShadow: "card" });',
        errors: [{ messageId: "visual" }],
      },
      {
        code: 'const a = css({ md: { fontWeight: "bold" } });',
        errors: [{ messageId: "visual" }],
      },
      {
        code: 'const a = css({ _hover: { bg: "bg.muted" } });',
        errors: [{ messageId: "visual" }],
      },
      {
        code: 'const a = css({ textStyle: "heading" });',
        errors: [{ messageId: "visual" }],
      },
      {
        code: 'const a = css({ transition: "all 0.2s" });',
        errors: [{ messageId: "visual" }],
      },
      {
        code: 'const a = styled.div({ color: "red" });',
        options: [{ callees: ["styled.div"] }],
        errors: [{ messageId: "visual" }],
      },
    ],
  }
);
