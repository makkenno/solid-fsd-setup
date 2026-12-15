/*!
 * The zIndex scale is copied from Park UI (https://github.com/chakra-ui/park-ui),
 * packages/preset/src/theme/tokens/z-index.ts at commit 102769cc91a9d36753dbc5893c74b7954b495efe.
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2025 cschroeter. The license is in ./park-ui.LICENSE
 */
import { defineSemanticTokens, defineTokens } from "@pandacss/dev";

/**
 * Park UI's stacking order. It decides which layer covers which, not how anything looks, so it is
 * taken as Park UI has it
 */
export const parkUiTokens = defineTokens({
  zIndex: {
    hide: { value: -1 },
    base: { value: 0 },
    docked: { value: 10 },
    dropdown: { value: 1000 },
    sticky: { value: 1100 },
    banner: { value: 1200 },
    overlay: { value: 1300 },
    modal: { value: 1400 },
    popover: { value: 1500 },
    skipLink: { value: 1600 },
    toast: { value: 1700 },
    tooltip: { value: 1800 },
  },
});

type PaletteRoles = Readonly<{
  activeBg: string;
  hoverBg: string;
  outlineBorder: string;
  plainFg: string;
  solidBg: string;
  solidBgHover: string;
  solidFg: string;
  subtleBg: string;
  subtleFg: string;
  surfaceBg: string;
  surfaceBorder: string;
  surfaceBorderHover: string;
}>;

const hoverAndActive = (roles: PaletteRoles) => ({
  active: { value: roles.activeBg },
  hover: { value: roles.hoverBg },
});

const palette = (roles: PaletteRoles) => ({
  outline: {
    bg: hoverAndActive(roles),
    border: { value: roles.outlineBorder },
    fg: { value: roles.plainFg },
  },
  plain: { bg: hoverAndActive(roles), fg: { value: roles.plainFg } },
  solid: {
    bg: {
      DEFAULT: { value: roles.solidBg },
      hover: { value: roles.solidBgHover },
    },
    fg: { value: roles.solidFg },
  },
  subtle: {
    bg: {
      DEFAULT: { value: roles.subtleBg },
      active: { value: roles.activeBg },
      hover: { value: roles.activeBg },
    },
    border: { value: roles.surfaceBorder },
    fg: { value: roles.subtleFg },
  },
  surface: {
    bg: { DEFAULT: { value: roles.surfaceBg }, ...hoverAndActive(roles) },
    border: {
      DEFAULT: { value: roles.surfaceBorder },
      hover: { value: roles.surfaceBorderHover },
    },
    fg: { value: roles.plainFg },
  },
});

/**
 * Park UI's token names, each pointing at a token of the design picker's preset, so the copied
 * recipes keep their names and take the colors, radii and shadows the person chose. No value is
 * set here. `gray` and `accent` are the two color palettes (`colorPalette`); Park UI's own colors
 * are not used. The table of names is in references/design-system.md of the setup skill
 */
export const parkUiSemanticTokens = defineSemanticTokens({
  colors: {
    accent: palette({
      activeBg: "{colors.accent.subtleHover}",
      hoverBg: "{colors.accent.subtle}",
      outlineBorder: "{colors.accent.default}",
      plainFg: "{colors.accent.text}",
      solidBg: "{colors.accent.default}",
      solidBgHover: "{colors.accent.hover}",
      solidFg: "{colors.accent.fg}",
      subtleBg: "{colors.accent.subtle}",
      subtleFg: "{colors.accent.subtleFg}",
      surfaceBg: "{colors.accent.subtle}",
      surfaceBorder: "{colors.accent.default}",
      surfaceBorderHover: "{colors.accent.hover}",
    }),
    black: { a7: { value: "{colors.bg.backdrop}" } },
    border: { DEFAULT: { value: "{colors.border.default}" } },
    canvas: { value: "{colors.bg.canvas}" },
    fg: { subtle: { value: "{colors.fg.muted}" } },
    gray: {
      1: { value: "{colors.bg.canvas}" },
      2: { value: "{colors.bg.muted}" },
      4: { value: "{colors.border.default}" },
      ...palette({
        activeBg: "{colors.border.default}",
        hoverBg: "{colors.bg.muted}",
        outlineBorder: "{colors.border.strong}",
        plainFg: "{colors.fg.default}",
        solidBg: "{colors.fg.default}",
        solidBgHover: "{colors.fg.muted}",
        solidFg: "{colors.bg.surface}",
        subtleBg: "{colors.bg.muted}",
        subtleFg: "{colors.fg.default}",
        surfaceBg: "{colors.bg.surface}",
        surfaceBorder: "{colors.border.strong}",
        surfaceBorderHover: "{colors.fg.muted}",
      }),
    },
  },
  radii: {
    l1: { value: "{radii.sm}" },
    l2: { value: "{radii.md}" },
    l3: { value: "{radii.lg}" },
  },
  shadows: {
    xs: { value: "{shadows.card}" },
    sm: { value: "{shadows.card}" },
    md: { value: "{shadows.float}" },
    lg: { value: "{shadows.float}" },
    xl: { value: "{shadows.float}" },
  },
});
