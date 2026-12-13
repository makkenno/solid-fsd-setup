import type { ParentComponent } from "solid-js";

import { motionId } from "../../lib/motion/index.ts";
import type { MotionKind } from "../../lib/motion/index.ts";

type MotionProps = Readonly<{
  /** Layout only, such as a column's width in a grid */
  class?: string;
  /**
   * `item` (the default) slides to its new place and grows in and out. `swap` is one of two
   * things shown in turn, such as a button and the form it opens, and only fades
   */
  kind?: MotionKind;
  /** The name that follows it across changes, unique on the screen, such as an item's id */
  name: string;
}>;

/**
 * A block that the page's layout animation (`createLayoutAnimation`) follows: when a change moves
 * it, it slides from where it was, and when it comes or goes, it grows in or fades out
 */
export const Motion: ParentComponent<MotionProps> = (props) => (
  <div class={props.class} {...motionId(props.name, props.kind)}>
    {props.children}
  </div>
);
