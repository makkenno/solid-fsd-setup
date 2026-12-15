/*!
 * Copied from Park UI (https://github.com/chakra-ui/park-ui), packages/preset/src/recipes/menu.ts
 * at commit 102769cc91a9d36753dbc5893c74b7954b495efe, and changed as docs/park-ui-mapping.md lists.
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2025 cschroeter. The license is in ../park-ui.LICENSE
 */
import { defineSlotRecipe } from "@pandacss/dev";

import { kobalteVars } from "../kobalte-vars.ts";

/**
 * Park UI's Menu on Kobalte's DropdownMenu: content is `Content`, item is `Item`, separator is
 * `Separator`, itemGroup is `Group`, itemGroupLabel is `GroupLabel`, itemText is `ItemLabel`,
 * itemIndicator is `ItemIndicator` and indicator is `Icon`. Kobalte's positioner takes no class.
 * As the result of a button, it appears at once and fades out over `exit`. The content takes the
 * float border and the float shadow the design picker chose, so it stands out from the page
 */
export const menuRecipe = defineSlotRecipe({
  className: "menu",
  slots: [
    "arrow",
    "arrowTip",
    "content",
    "contextTrigger",
    "indicator",
    "item",
    "itemGroup",
    "itemGroupLabel",
    "itemIndicator",
    "itemText",
    "positioner",
    "separator",
    "trigger",
    "triggerItem",
  ],
  base: {
    content: {
      ...kobalteVars.popperContent,
      "--menu-z-index": "zIndex.dropdown",

      bg: "gray.surface.bg",
      border: "float",
      borderRadius: "l3",
      boxShadow: "md",
      display: "flex",
      flexDirection: "column",
      maxH: "min(var(--available-height), {sizes.96})",
      minWidth: "max(var(--reference-width), {sizes.40})",
      outline: "0",
      overflow: "hidden",
      overflowY: "auto",
      position: "relative",
      zIndex: "calc(var(--menu-z-index) + var(--layer-index, 0))",
      transitionProperty: "opacity",
      transitionTimingFunction: "outQuint",
      _open: {
        transitionDuration: "instant",
      },
      _closed: {
        opacity: "0",
        pointerEvents: "none",
        transitionDuration: "exit",
      },
    },
    item: {
      alignItems: "center",
      borderRadius: "l2",
      display: "flex",
      flex: "0 0 auto",
      outline: "0",
      textAlign: "start",
      textDecoration: "none",
      userSelect: "none",
      width: "100%",
      _highlighted: {
        bg: "gray.surface.bg.hover",
      },
      _disabled: {
        layerStyle: "disabled",
      },
    },
    trigger: {
      _focusVisible: {
        focusVisibleRing: "outside",
      },
    },
    itemGroupLabel: {
      alignItems: "flex-start",
      color: "fg.subtle",
      display: "flex",
      flexDirection: "column",
      fontWeight: "medium",
      gap: "1px",
      justifyContent: "center",
      _after: {
        content: '""',
        width: "100%",
        height: "1px",
        bg: "border",
      },
    },
    itemIndicator: {
      justifyContent: "flex-end",
      display: "flex",
      flex: "1",
      _checked: {
        _icon: {
          color: "colorPalette.plain.fg",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },

  variants: {
    size: {
      xs: {
        content: { p: "1", gap: "0.5", textStyle: "sm" },
        item: { px: "1", minH: "8", gap: "2", _icon: { boxSize: "3.5" } },
        itemGroup: { gap: "0.5" },
        itemGroupLabel: { px: "1", height: "8" },
        separator: { mx: "-1", my: "0.5" },
      },
      sm: {
        content: { p: "1", gap: "0.5", textStyle: "sm" },
        item: { px: "1.5", minH: "9", gap: "2", _icon: { boxSize: "4" } },
        itemGroup: { gap: "0.5" },
        itemGroupLabel: { px: "1.5", height: "9" },
        separator: { mx: "-1.5", my: "0.5" },
      },
      md: {
        content: { p: "1", gap: "0.5", textStyle: "md" },
        item: { px: "2", minH: "10", gap: "2", _icon: { boxSize: "4" } },
        itemGroup: { gap: "0.5" },
        itemGroupLabel: { px: "2", height: "10" },
        separator: { mx: "-2", my: "0.5" },
      },
      lg: {
        content: { p: "1", gap: "0.5", textStyle: "md" },
        item: { px: "2.5", minH: "11", gap: "2", _icon: { boxSize: "4.5" } },
        itemGroup: { gap: "0.5" },
        itemGroupLabel: { px: "2.5", height: "11" },
        separator: { mx: "-2.5", my: "0.5" },
      },
      xl: {
        content: { p: "1", gap: "1", textStyle: "lg" },
        item: { px: "3", minH: "12", gap: "3", _icon: { boxSize: "5" } },
        itemGroup: { gap: "1" },
        itemGroupLabel: { px: "3", height: "12" },
        separator: { mx: "-3", my: "0" },
      },
    },
  },
});
