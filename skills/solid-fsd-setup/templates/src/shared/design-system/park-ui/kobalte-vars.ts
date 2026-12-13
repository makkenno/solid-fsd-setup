import type { SystemStyleObject } from "@pandacss/dev";

/**
 * The CSS variables Ark UI sets on its parts and Park UI's recipes read, filled from what Kobalte
 * sets instead. Ark puts `--z-index` on a dialog backdrop; Kobalte sets none, so the token stands
 * in. Ark puts `--available-height`, `--available-width`, `--reference-width` and
 * `--transform-origin` on a popper's positioner; Kobalte puts its `--kb-popper-*` variables there,
 * and the content inherits them. Spread `popperContent` into the slot that gets Kobalte's `Content`
 */
export const kobalteVars = {
  dialogBackdrop: { "--z-index": "zIndex.modal" },
  popperContent: {
    "--available-height": "var(--kb-popper-content-available-height)",
    "--available-width": "var(--kb-popper-content-available-width)",
    "--reference-width": "var(--kb-popper-anchor-width)",
    "--transform-origin": "var(--kb-popper-content-transform-origin)",
  },
} satisfies Record<string, SystemStyleObject>;
