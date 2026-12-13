import { flush } from "solid-js";

import { play, prefersLessMotion } from "./timing.ts";

const idAttribute = "data-motion-id";
const kindAttribute = "data-motion";
const idSelector = `[${idAttribute}]`;

/**
 * How an element marked with `motionId` moves when a change puts it somewhere else.
 * `item` (a row of a list, a tile of a grid) slides to its new place, grows in when it appears and shrinks away
 * when it goes. `swap` (one of two things shown in turn, such as a button and its form) stays
 * where it is laid out and only fades in and out
 */
export type MotionKind = "item" | "swap";

/** The attributes that let `createLayoutAnimation` follow an element across a change */
export const motionId = (id: string, kind: MotionKind = "item") => ({
  [idAttribute]: id,
  [kindAttribute]: kind,
});

type Snapshot = Readonly<{
  element: HTMLElement;
  kind: MotionKind;
  parentId: string | undefined;
  rect: DOMRect;
}>;

type Offset = Readonly<{ x: number; y: number }>;

const still: Offset = { x: 0, y: 0 };

const idOf = (element: Element | null | undefined) =>
  element?.getAttribute(idAttribute) ?? undefined;

const measure = (): Map<string, Snapshot> => {
  const snapshots = new Map<string, Snapshot>();
  for (const element of document.querySelectorAll<HTMLElement>(idSelector)) {
    const id = idOf(element);
    if (id !== undefined) {
      snapshots.set(id, {
        element,
        kind: element.getAttribute(kindAttribute) === "swap" ? "swap" : "item",
        parentId: idOf(element.parentElement?.closest(idSelector)),
        rect: element.getBoundingClientRect(),
      });
    }
  }
  return snapshots;
};

const isHtmlElement = (node: Node): node is HTMLElement =>
  node.nodeType === Node.ELEMENT_NODE && "style" in node;

/** A copy of an element that has gone, left where it was while it fades out */
const leaveGhost = (snapshot: Snapshot) => {
  const ghost = snapshot.element.cloneNode(true);
  if (!isHtmlElement(ghost)) {
    return;
  }
  for (const element of [ghost, ...ghost.querySelectorAll("*")]) {
    element.removeAttribute("id");
    element.removeAttribute(idAttribute);
  }
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  Object.assign(ghost.style, {
    boxSizing: "border-box",
    height: `${snapshot.rect.height}px`,
    left: `${snapshot.rect.left}px`,
    listStyle: "none",
    margin: "0",
    pointerEvents: "none",
    position: "fixed",
    top: `${snapshot.rect.top}px`,
    width: `${snapshot.rect.width}px`,
  });
  document.body.append(ghost);
  const shrink = snapshot.kind === "item" && !prefersLessMotion();
  const animation = play(
    ghost,
    [
      { opacity: "1", transform: "none" },
      { opacity: "0", transform: shrink ? "scale(0.95)" : "none" },
    ],
    "exit"
  );
  const remove = () => {
    ghost.remove();
  };
  if (animation === undefined) {
    remove();
  } else {
    animation.addEventListener("finish", remove, { once: true });
    animation.addEventListener("cancel", remove, { once: true });
  }
};

const enter = (snapshot: Snapshot) => {
  const grow = snapshot.kind === "item" && !prefersLessMotion();
  return play(
    snapshot.element,
    [
      { opacity: "0", transform: grow ? "scale(0.95)" : "none" },
      { opacity: "1", transform: "none" },
    ],
    "base"
  );
};

const slide = (element: Element, offset: Offset) =>
  prefersLessMotion()
    ? play(element, [{ opacity: "0" }, { opacity: "1" }], "fast")
    : play(
        element,
        [
          { transform: `translate(${offset.x}px, ${offset.y}px)` },
          { transform: "none" },
        ],
        "base"
      );

/** Whether `id` or one of the marked elements around it is in `ids` */
const within = (
  ids: ReadonlySet<string>,
  snapshot: Snapshot | undefined
): boolean => snapshot?.parentId !== undefined && ids.has(snapshot.parentId);

/**
 * Moves the marked elements from where they were (`before`) to where the change put them
 * (`after`): FLIP. Each slides by its own offset less the one its marked parent already slides
 * by, so an item inside a moving group moves with the group
 */
const animateChange = (
  before: ReadonlyMap<string, Snapshot>,
  after: ReadonlyMap<string, Snapshot>,
  origins: ReadonlyMap<string, DOMRect>,
  slides: WeakMap<Element, Animation>
) => {
  const offsets = new Map<string, Offset>();
  const entered = new Set<string>();
  for (const [id, now] of after) {
    const parent =
      now.parentId === undefined ? still : (offsets.get(now.parentId) ?? still);
    const was = before.get(id);
    if (was === undefined) {
      entered.add(id);
      offsets.set(id, parent);
      if (!within(entered, now)) {
        enter(now);
      }
      continue;
    }
    const from = origins.get(id) ?? was.rect;
    const offset = {
      x: from.left - now.rect.left,
      y: from.top - now.rect.top,
    };
    const own = { x: offset.x - parent.x, y: offset.y - parent.y };
    if (now.kind === "swap" || (Math.abs(own.x) < 1 && Math.abs(own.y) < 1)) {
      offsets.set(id, parent);
      continue;
    }
    offsets.set(id, offset);
    const animation = slide(now.element, own);
    if (animation !== undefined) {
      slides.set(now.element, animation);
    }
  }
  const gone = new Set<string>();
  for (const [id, was] of before) {
    if (!after.has(id)) {
      gone.add(id);
      if (!within(gone, was)) {
        leaveGhost(was);
      }
    }
  }
};

/**
 * Animates the changes of a screen whose parts are marked with `motionId`. `animate(change)`
 * wraps a function that changes what is shown: it notes where each marked element is, runs the
 * change, and then slides moved elements from where they were, grows new ones in and fades out
 * copies of the ones that went. A change that comes while elements still move starts from
 * where they are on screen, so nothing jumps and input is never held back
 */
export const createLayoutAnimation = () => {
  const slides = new WeakMap<Element, Animation>();
  const origins = new Map<string, DOMRect>();
  let depth = 0;
  const run = (change: () => void) => {
    if (depth > 0 || typeof document === "undefined") {
      change();
      return;
    }
    const before = measure();
    for (const snapshot of before.values()) {
      slides.get(snapshot.element)?.cancel();
    }
    depth += 1;
    try {
      change();
      flush();
    } finally {
      depth -= 1;
    }
    animateChange(before, measure(), origins, slides);
    origins.clear();
  };
  return {
    animate:
      <Args extends unknown[]>(change: (...args: Args) => void) =>
      (...args: Args) => {
        run(() => {
          change(...args);
        });
      },
    /**
     * Makes the next change move the element marked `id` from a box whose top left corner is at
     * `point` instead of from where it is laid out, such as an item dropped where the pointer let
     * it go
     */
    placeFrom: (id: string, point: Readonly<{ x: number; y: number }>) => {
      const element = document.querySelector(
        `[${idAttribute}="${CSS.escape(id)}"]`
      );
      if (element !== null) {
        const box = element.getBoundingClientRect();
        origins.set(id, new DOMRect(point.x, point.y, box.width, box.height));
      }
    },
  };
};

export type LayoutAnimation = ReturnType<typeof createLayoutAnimation>;
