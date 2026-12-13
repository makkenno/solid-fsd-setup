import { play, prefersLessMotion } from "./timing.ts";

/**
 * Makes `outer` grow and shrink smoothly to the height of `content`, which it holds, whenever
 * the content's height changes (a form opens, an item is added, a text gets longer). It starts
 * from the height on screen, so a change during the animation turns it around without a jump.
 * `clip` hides what overflows while it runs, for content that is taller than the space at first.
 * Returns the function that stops following
 */
export const followHeight = (
  outer: HTMLElement | undefined,
  content: HTMLElement | undefined,
  clip: boolean
): (() => void) => {
  let last: number | undefined;
  let running: Animation | undefined;
  const resize = (box: HTMLElement, inner: HTMLElement) => {
    const next = inner.getBoundingClientRect().height;
    const previous = last;
    last = next;
    if (previous === undefined || previous === next || prefersLessMotion()) {
      return;
    }
    const from =
      running?.playState === "running"
        ? box.getBoundingClientRect().height
        : previous;
    running?.cancel();
    const overflow = clip ? "clip" : "visible";
    running = play(
      box,
      [
        { height: `${from}px`, overflow },
        { height: `${next}px`, overflow },
      ],
      "base"
    );
  };
  const observer =
    outer === undefined ||
    content === undefined ||
    typeof ResizeObserver === "undefined"
      ? undefined
      : new ResizeObserver(() => {
          resize(outer, content);
        });
  if (content !== undefined) {
    observer?.observe(content);
  }
  return () => {
    observer?.disconnect();
    running?.cancel();
  };
};
