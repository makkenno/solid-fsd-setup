import { ruleTester } from "../lib/rule-tester.ts";
import { preferFocusVisible } from "./prefer-focus-visible.ts";

ruleTester.run("prefer-focus-visible", preferFocusVisible, {
  valid: [
    { code: 'const a = css({ _focusVisible: { outline: "2px solid" } });' },
    {
      code: 'const a = css({ _focusWithin: { borderColor: "accent.default" } });',
    },
    { code: 'const a = css({ "&:focus-visible": { outline: "2px solid" } });' },
    { code: 'const a = css({ "&:focus-within": { outline: "none" } });' },
    { code: "const { _focus } = props;" },
  ],
  invalid: [
    {
      code: 'const a = css({ _focus: { outline: "2px solid" } });',
      errors: [{ messageId: "focus" }],
    },
    {
      code: 'const a = css({ "&:focus": { outline: "2px solid" } });',
      errors: [{ messageId: "focus" }],
    },
    {
      code: 'const a = css({ "&:hover, &:focus": { bg: "bg.muted" } });',
      errors: [{ messageId: "focus" }],
    },
    {
      code: 'const r = defineRecipe({ base: { _focus: { outline: "none" } } });',
      errors: [{ messageId: "focus" }],
    },
  ],
});
