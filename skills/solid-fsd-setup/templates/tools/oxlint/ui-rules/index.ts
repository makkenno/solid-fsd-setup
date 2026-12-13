/**
 * UI rules for a Solid 2.0 + Panda CSS design system, as an Oxlint JS plugin.
 *
 * Register it in the lint config:
 *   jsPlugins: [{ name: "ui", specifier: "./tools/oxlint/ui-rules/index.ts" }]
 *
 * Rules:
 *   ui/loading-requires-skeleton               <Loading> needs a skeleton fallback
 *   ui/no-conditional-overlay                  overlays open with `open`, not by mounting
 *
 *   ui/prefer-focus-visible                    `_focusVisible` instead of `_focus`
 *   ui/no-hover-interaction                    no hover event handlers
 *   ui/no-visual-styles-outside-design-system  only layout and spacing outside shared/ui
 */
import { definePlugin } from "@oxlint/plugins";

import { loadingRequiresSkeleton } from "./rules/loading-requires-skeleton.ts";
import { noConditionalOverlay } from "./rules/no-conditional-overlay.ts";
import { noHoverInteraction } from "./rules/no-hover-interaction.ts";
import { noVisualStylesOutsideDesignSystem } from "./rules/no-visual-styles-outside-design-system.ts";
import { preferFocusVisible } from "./rules/prefer-focus-visible.ts";

export default definePlugin({
  meta: { name: "ui" },
  rules: {
    "loading-requires-skeleton": loadingRequiresSkeleton,
    "no-conditional-overlay": noConditionalOverlay,
    "no-hover-interaction": noHoverInteraction,
    "no-visual-styles-outside-design-system": noVisualStylesOutsideDesignSystem,
    "prefer-focus-visible": preferFocusVisible,
  },
});
