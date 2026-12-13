/*!
 * Copied from Park UI (https://github.com/chakra-ui/park-ui), packages/preset/src/theme/text-styles.ts
 * and layer-styles.ts at commit 102769cc91a9d36753dbc5893c74b7954b495efe, and changed as
 * docs/park-ui-mapping.md lists.
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2025 cschroeter. The license is in ./park-ui.LICENSE
 */
import { defineLayerStyles, defineTextStyles } from "@pandacss/dev";

/**
 * Park UI's text style names on the design picker's font sizes and line heights. The picker has no
 * size below `sm`, so `xs` takes `sm`. Text in controls and short labels takes the `caption` line
 * height, body text `body`, and larger text `heading`
 */
export const parkUiTextStyles = defineTextStyles({
  xs: { value: { fontSize: "sm", lineHeight: "caption" } },
  sm: { value: { fontSize: "sm", lineHeight: "caption" } },
  md: { value: { fontSize: "md", lineHeight: "body" } },
  lg: { value: { fontSize: "lg", lineHeight: "heading" } },
  xl: { value: { fontSize: "xl", lineHeight: "heading" } },
  "2xl": { value: { fontSize: "2xl", lineHeight: "heading" } },
  "3xl": { value: { fontSize: "3xl", lineHeight: "heading" } },
  label: {
    value: { fontSize: "sm", fontWeight: "medium", lineHeight: "caption" },
  },
});

/** Park UI's layer style for a part that cannot be used */
export const parkUiLayerStyles = defineLayerStyles({
  disabled: {
    value: {
      cursor: "not-allowed",
      filter: "grayscale(100%)",
      opacity: "0.67",
    },
  },
});
