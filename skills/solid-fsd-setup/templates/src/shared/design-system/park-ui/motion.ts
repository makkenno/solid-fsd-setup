import type { SystemStyleObject } from "@pandacss/dev";

type HiddenState = Readonly<{
  opacity: string;
  scale?: string;
  translate?: string;
}>;

/**
 * A Park UI `_open`/`_closed` keyframe pair (such as `slide-from-top, fade-in` and
 * `slide-to-top, fade-out`) as a transition: the part starts from `hidden` when it opens
 * (`@starting-style`) and goes back to it when it closes (`data-closed`). Being a transition, a
 * part closing halfway turns back from where it is when opened again. With reduced motion,
 * `translate` and `scale` stay put and only the fade runs. The durations and easing are set by the
 * slot that spreads this
 */
export const openCloseFrom = (hidden: HiddenState): SystemStyleObject => {
  const state: SystemStyleObject = {
    ...hidden,
    _motionReduce: { scale: "none", translate: "none" },
  };
  return { _closed: state, _open: { _starting: state } };
};
