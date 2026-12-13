import { token } from "styled-system/tokens";

/** The `durations` tokens that motion in script uses */
export type MotionDuration = "base" | "exit" | "fast";

/**
 * The timing of the design system's `durations` token `duration` with EaseOutQuint, for the Web
 * Animations API
 */
const timing = (duration: MotionDuration): KeyframeAnimationOptions => ({
  duration: Number(token(`durations.${duration}`).replace("ms", "")),
  easing: token("easings.outQuint"),
});

/** Whether the person asked for less motion (`prefers-reduced-motion: reduce`) */
export const prefersLessMotion = (): boolean =>
  typeof matchMedia === "function" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Runs `keyframes` on `element` with the Web Animations API, where the browser has it (a unit
 * test's DOM, such as happy-dom, may not)
 */
export const play = (
  element: Element,
  keyframes: Keyframe[],
  duration: MotionDuration
): Animation | undefined =>
  typeof element.animate === "function"
    ? element.animate(keyframes, timing(duration))
    : undefined;
