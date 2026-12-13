import { onSettled } from "solid-js";
import type { ParentComponent } from "solid-js";

import { followHeight } from "../../lib/motion/index.ts";

type AutoHeightProps = Readonly<{
  /**
   * Hides what overflows while the height changes, for content that swaps for something taller,
   * such as a button that opens a form. A list whose items slide in from elsewhere leaves it off
   */
  clip?: boolean;
}>;

/**
 * A block whose height follows its content smoothly instead of jumping, so what is below it
 * slides along when a form opens or a list grows. With less motion the height changes at once
 */
export const AutoHeight: ParentComponent<AutoHeightProps> = (props) => {
  let outer: HTMLDivElement | undefined;
  let content: HTMLDivElement | undefined;
  onSettled(() => followHeight(outer, content, props.clip ?? false));
  return (
    <div
      ref={(element) => {
        outer = element;
      }}
    >
      <div
        ref={(element) => {
          content = element;
        }}
      >
        {props.children}
      </div>
    </div>
  );
};
