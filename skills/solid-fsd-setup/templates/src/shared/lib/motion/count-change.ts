import { play, prefersLessMotion } from "./timing.ts";

/**
 * Shows that a number in `element` changed: the new number comes in from below when it grew
 * and from above when it shrank, as a counter rolls. With less motion it only fades in
 */
export const showCountChange = (
  element: Element,
  previous: string,
  next: string
) => {
  const grew = Number(next) >= Number(previous);
  const from = prefersLessMotion()
    ? { opacity: "0" }
    : { opacity: "0", transform: `translateY(${grew ? "40%" : "-40%"})` };
  play(element, [from, { opacity: "1", transform: "none" }], "base");
};
