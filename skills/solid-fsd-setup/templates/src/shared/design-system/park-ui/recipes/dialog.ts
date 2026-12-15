/*!
 * Copied from Park UI (https://github.com/chakra-ui/park-ui), packages/preset/src/recipes/dialog.ts
 * at commit 102769cc91a9d36753dbc5893c74b7954b495efe, and changed as docs/park-ui-mapping.md lists.
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2025 cschroeter. The license is in ../park-ui.LICENSE
 */
import { defineSlotRecipe } from "@pandacss/dev";

import { kobalteVars } from "../kobalte-vars.ts";
import { openCloseFrom } from "../motion.ts";

/**
 * Park UI's Dialog on Kobalte's Dialog and AlertDialog: backdrop is `Overlay`, content is
 * `Content`, title is `Title`, description is `Description` and closeTrigger is `CloseButton`.
 * Kobalte has no positioner, so a div takes it. Use `description` with AlertDialog, which names
 * the question. It opens with a fade and a 0.5rem move from above over `base` and closes over
 * `exit`, as transitions that turn back when reopened. The content takes the float border and
 * the float shadow the design picker chose, so it stands out from the page in both themes
 */
export const dialogRecipe = defineSlotRecipe({
  className: "dialog",
  slots: [
    "trigger",
    "backdrop",
    "positioner",
    "content",
    "title",
    "description",
    "closeTrigger",
    "header",
    "body",
    "footer",
  ],
  base: {
    backdrop: {
      ...kobalteVars.dialogBackdrop,
      background: "black.a7",
      height: "100dvh",
      left: "0",
      position: "fixed",
      top: "0",
      width: "100dvw",
      zIndex: "var(--z-index)",
      transitionProperty: "opacity",
      transitionTimingFunction: "outQuint",
      _open: {
        transitionDuration: "base",
        _starting: { opacity: "0" },
      },
      _closed: {
        opacity: "0",
        pointerEvents: "none",
        transitionDuration: "exit",
      },
    },
    positioner: {
      "--dialog-z-index": "zIndex.modal",
      display: "flex",
      height: "100dvh",
      justifyContent: "center",
      left: 0,
      overscrollBehaviorY: "none",
      position: "fixed",
      top: 0,
      width: "100dvw",
      zIndex: "calc(var(--dialog-z-index) + var(--layer-index, 0))",
    },

    title: {
      fontWeight: "semibold",
      textStyle: "lg",
    },
    description: {
      color: "fg.muted",
      textStyle: "sm",
    },
    closeTrigger: {
      pos: "absolute",
      top: "3",
      insetEnd: "3",
    },
    content: {
      "--dialog-z-index": "zIndex.modal",
      bg: "gray.surface.bg",
      border: "float",
      borderRadius: "l3",
      boxShadow: "lg",
      display: "flex",
      flexDirection: "column",
      my: "var(--dialog-margin, var(--dialog-base-margin))",
      outline: 0,
      position: "relative",
      textStyle: "sm",
      width: "100%",
      zIndex: "calc(var(--dialog-z-index) + var(--layer-index, 0))",
      py: { base: "4", md: "6" },
      gap: { base: "4", md: "6" },
      transitionProperty: "opacity, translate, scale",
      transitionTimingFunction: "outQuint",
      _open: {
        transitionDuration: "base",
      },
      _closed: {
        pointerEvents: "none",
        transitionDuration: "exit",
      },
    },
    header: {
      display: "flex",
      flexDirection: "column",
      gap: "0.5",
      px: { base: "4", md: "6" },
      flex: "0",
    },
    body: {
      display: "flex",
      flex: "1",
      flexDirection: "column",
      alignItems: "stretch",
      px: { base: "4", md: "6" },
    },
    footer: {
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-end",
      flex: "0",
      gap: "3",
      px: { base: "4", md: "6" },
    },
  },
  defaultVariants: {
    size: "md",
    scrollBehavior: "outside",
    placement: "center",
    motionPreset: "slide-in-top",
  },
  variants: {
    motionPreset: {
      scale: {
        content: openCloseFrom({ scale: "0.95", opacity: "0" }),
      },
      "slide-in-bottom": {
        content: openCloseFrom({ translate: "0 0.5rem", opacity: "0" }),
      },
      "slide-in-top": {
        content: openCloseFrom({ translate: "0 -0.5rem", opacity: "0" }),
      },
      "slide-in-left": {
        content: openCloseFrom({ translate: "-0.5rem 0", opacity: "0" }),
      },
      "slide-in-right": {
        content: openCloseFrom({ translate: "0.5rem 0", opacity: "0" }),
      },
      none: {},
    },
    size: {
      xs: { content: { maxW: "xs" } },
      sm: { content: { maxW: "sm" } },
      md: { content: { maxW: "md" } },
      lg: { content: { maxW: "lg" } },
      xl: { content: { maxW: "xl" } },
      cover: {
        positioner: { padding: "8" },
        content: {
          width: "100%",
          height: "100%",
          "--dialog-margin": "0",
        },
      },
      full: {
        content: {
          maxW: "100dvw",
          minH: "100dvh",
          "--dialog-margin": "0",
          borderRadius: "0",
        },
      },
    },
    placement: {
      center: {
        positioner: {
          alignItems: "center",
        },
        content: {
          "--dialog-base-margin": "auto",
          mx: "auto",
        },
      },
      top: {
        positioner: {
          alignItems: "flex-start",
        },
        content: {
          "--dialog-base-margin": "spacing.16",
          mx: "auto",
        },
      },
      bottom: {
        positioner: {
          alignItems: "flex-end",
        },
        content: {
          "--dialog-base-margin": "spacing.16",
          mx: "auto",
        },
      },
    },
    scrollBehavior: {
      inside: {
        positioner: {
          overflow: "hidden",
        },
        content: {
          maxH: "calc(100% - 7.5rem)",
        },
        body: {
          overflow: "auto",
        },
      },
      outside: {
        positioner: {
          overflow: "auto",
          pointerEvents: "auto",
        },
      },
    },
  },
});
