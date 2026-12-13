/*!
 * Copied from Park UI (https://github.com/chakra-ui/park-ui), packages/preset/src/theme/global-css.ts
 * at commit 102769cc91a9d36753dbc5893c74b7954b495efe, and changed as docs/park-ui-mapping.md lists.
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2025 cschroeter. The license is in ./park-ui.LICENSE
 */
import { defineGlobalStyles } from "@pandacss/dev";

/**
 * The page-wide variables Park UI's recipes and Panda's base styles read: the border, placeholder,
 * selection and focus ring colors. They come from the design picker's tokens. The focus ring takes
 * the accent color, which the picker checks against the surface. The body's background and text
 * are left to the design picker's preset
 */
export const parkUiGlobalCss = defineGlobalStyles({
  "*": {
    "--global-color-border": "colors.border",
    "--global-color-focus-ring": "colors.accent.default",
    "--global-color-placeholder": "colors.fg.subtle",
    "--global-color-selection": "colors.accent.subtle",
  },
  html: {
    colorPalette: "gray",
  },
});
