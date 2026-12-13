/*!
 * Copied from Park UI (https://github.com/chakra-ui/park-ui), packages/preset/src/theme/conditions.ts
 * at commit 102769cc91a9d36753dbc5893c74b7954b495efe, and changed as docs/park-ui-mapping.md lists.
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2025 cschroeter. The license is in ./park-ui.LICENSE
 */

/**
 * Park UI's conditions, with the attributes Kobalte sets where Ark UI sets others. Kobalte marks an
 * open part `data-expanded` (Ark: `data-state="open"`), a half-checked box `data-indeterminate`
 * (Ark: `data-state="indeterminate"`) and a pressed toggle `data-pressed` (Ark: `data-state="on"`).
 * Park UI's `light` is left out, as it would match the base theme the design picker writes
 */
export const parkUiConditions = {
  active: "&:not(:disabled):active",
  checked:
    "&:is(:checked, [data-checked], [data-state=checked], [aria-checked=true], [data-state=indeterminate], [data-indeterminate])",
  hover: "&:not(:disabled):hover",
  invalid: "&:is(:user-invalid, [data-invalid], [aria-invalid=true])",
  on: "&:is([data-state=on], [data-pressed])",
  open: '&:is([open], [data-open], [data-state="open"], :popover-open, [data-expanded])',
};
