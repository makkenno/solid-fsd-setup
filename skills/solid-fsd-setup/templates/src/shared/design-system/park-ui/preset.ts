import { definePreset } from "@pandacss/dev";

import { parkUiConditions } from "./conditions.ts";
import { parkUiGlobalCss } from "./global-css.ts";
import { dialogRecipe, menuRecipe } from "./recipes/index.ts";
import { parkUiLayerStyles, parkUiTextStyles } from "./text-styles.ts";
import { parkUiSemanticTokens, parkUiTokens } from "./tokens.ts";

/**
 * The component recipes copied from Park UI and put on Kobalte's parts, with what they need from
 * Park UI's theme: Kobalte's attributes in the conditions, Park UI's token and text style names
 * pointed at the design picker's tokens, and the page-wide variables. Add it to `presets` in
 * panda.config.ts after the design picker's preset, which it reads
 */
export const parkUiPreset = definePreset({
  name: "park-ui-on-kobalte",
  conditions: { extend: parkUiConditions },
  globalCss: { extend: parkUiGlobalCss },
  theme: {
    extend: {
      layerStyles: parkUiLayerStyles,
      semanticTokens: parkUiSemanticTokens,
      slotRecipes: { dialog: dialogRecipe, menu: menuRecipe },
      textStyles: parkUiTextStyles,
      tokens: parkUiTokens,
    },
  },
});
