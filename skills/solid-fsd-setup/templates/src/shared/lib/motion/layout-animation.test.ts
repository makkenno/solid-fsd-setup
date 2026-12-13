import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { createLayoutAnimation, motionId } from "./layout-animation.ts";

vi.mock("styled-system/tokens", () => ({
  token: (path: string) =>
    ({
      "durations.base": "350ms",
      "durations.exit": "250ms",
      "durations.fast": "150ms",
      "easings.outQuint": "cubic-bezier(0.22, 1, 0.36, 1)",
    })[path] ?? "",
}));

const rowHeight = 40;

type FakeAnimation = Readonly<{
  addEventListener: (type: string, listener: () => void) => void;
  cancel: () => void;
  end: () => void;
  playState: "running";
}>;

type Played = Readonly<{
  animation: FakeAnimation;
  element: Element;
  keyframes: Keyframe[];
  options: KeyframeAnimationOptions;
}>;

let played: Played[] = [];

const fakeAnimation = (): FakeAnimation => {
  const listeners = new Map<string, () => void>();
  return {
    addEventListener: (type, listener) => {
      listeners.set(type, listener);
    },
    cancel: vi.fn<() => void>(),
    end: () => listeners.get("finish")?.(),
    playState: "running",
  };
};

const lessMotion = (matches: boolean) => {
  vi.stubGlobal("matchMedia", () => ({ matches }));
};

beforeEach(() => {
  played = [];
  lessMotion(false);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function rect(this: HTMLElement): DOMRect {
      const parent = this.parentElement;
      const index = [...(parent?.children ?? [])].indexOf(this);
      const parentTop =
        parent === null || parent === document.body
          ? 0
          : parent.getBoundingClientRect().top;
      return new DOMRect(0, parentTop + index * rowHeight, 200, rowHeight);
    }
  );
  Object.defineProperty(Element.prototype, "animate", {
    configurable: true,
    value: function animate(
      this: Element,
      keyframes: Keyframe[],
      options: KeyframeAnimationOptions
    ) {
      const animation = fakeAnimation();
      played.push({ animation, element: this, keyframes, options });
      return animation;
    },
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

const item = (id: string) => {
  const element = document.createElement("li");
  element.id = `label-${id}`;
  for (const [name, value] of Object.entries(motionId(id))) {
    element.setAttribute(name, value);
  }
  return element;
};

const group = (id: string, ...childIds: string[]) => {
  const element = item(id);
  element.append(...childIds.map((childId) => item(childId)));
  return element;
};

const list = (...ids: string[]) => {
  const parent = document.createElement("ul");
  parent.append(...ids.map((id) => item(id)));
  document.body.append(parent);
  return parent;
};

const byId = (id: string): HTMLElement => {
  const element = document.querySelector<HTMLElement>(
    `[data-motion-id="${id}"]`
  );
  if (element === null) {
    throw new Error(`no element marked ${id}`);
  }
  return element;
};

const playedOn = (element: Element) =>
  played.filter((entry) => entry.element === element);

const firstOn = (element: Element): Played => {
  const [first] = playedOn(element);
  if (first === undefined) {
    throw new Error("nothing played on the element");
  }
  return first;
};

const ghostPlayed = (): Played & Readonly<{ element: HTMLElement }> => {
  const element = document.querySelector<HTMLElement>("body > [aria-hidden]");
  const ghost = played.find((entry) => entry.element === element);
  if (ghost === undefined || element === null) {
    throw new Error("no copy of a removed element was played");
  }
  return { ...ghost, element };
};

const moveFirstToEnd = (parent: HTMLElement) => {
  const [first] = parent.children;
  if (first !== undefined) {
    parent.append(first);
  }
};

describe("createLayoutAnimation: moving", () => {
  it("slides a moved element from where it was to where the change put it", () => {
    const parent = list("a", "b", "c");
    createLayoutAnimation().animate(() => {
      parent.append(byId("a"));
    })();
    expect(firstOn(byId("a")).keyframes).toStrictEqual([
      { transform: `translate(0px, ${-2 * rowHeight}px)` },
      { transform: "none" },
    ]);
    expect(firstOn(byId("b")).keyframes[0]).toStrictEqual({
      transform: `translate(0px, ${rowHeight}px)`,
    });
    expect(firstOn(byId("a")).options).toStrictEqual({
      duration: 350,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    });
  });

  it("only fades a moved element in at its new place when less motion is asked for", () => {
    lessMotion(true);
    const parent = list("a", "b");
    createLayoutAnimation().animate(() => {
      parent.append(byId("a"));
    })();
    expect(firstOn(byId("a")).keyframes).toStrictEqual([
      { opacity: "0" },
      { opacity: "1" },
    ]);
    expect(firstOn(byId("a")).options.duration).toBe(150);
  });

  it("starts the next change from where a moving element is, cancelling its slide", () => {
    const parent = list("a", "b");
    const move = createLayoutAnimation().animate(() => {
      moveFirstToEnd(parent);
    });
    move();
    const first = firstOn(byId("a"));
    move();
    expect(first.animation.cancel).toHaveBeenCalledOnce();
  });
});

describe("createLayoutAnimation: groups", () => {
  it("moves an item inside a moving group with the group, without a slide of its own", () => {
    const parent = list();
    parent.append(group("a", "a1"), group("b", "b1"));
    createLayoutAnimation().animate(() => {
      parent.append(byId("a"));
    })();
    expect(firstOn(byId("a")).keyframes[0]).toStrictEqual({
      transform: `translate(0px, ${-rowHeight}px)`,
    });
    expect(playedOn(byId("a1"))).toHaveLength(0);
  });

  it("grows a new group in as one, not each item inside it", () => {
    const parent = list("a");
    createLayoutAnimation().animate(() => {
      parent.append(group("b", "b1"));
    })();
    expect(playedOn(byId("b"))).toHaveLength(1);
    expect(playedOn(byId("b1"))).toHaveLength(0);
  });

  it("fades out one copy of a removed group, not one for each item inside it", () => {
    const parent = list();
    parent.append(group("a", "a1"), group("b", "b1"));
    createLayoutAnimation().animate(() => {
      byId("a").remove();
    })();
    expect(document.querySelectorAll("body > [aria-hidden]")).toHaveLength(1);
  });
});

describe("createLayoutAnimation: placing", () => {
  it("moves an element from the point given by placeFrom, such as where it was dropped", () => {
    const parent = list("a", "b");
    const layout = createLayoutAnimation();
    layout.placeFrom("b", { x: 30, y: 100 });
    layout.animate(() => {
      parent.prepend(byId("b"));
    })();
    expect(firstOn(byId("b")).keyframes[0]).toStrictEqual({
      transform: "translate(30px, 100px)",
    });
  });
});

describe("createLayoutAnimation: coming and going", () => {
  it("grows a new element in and leaves the ones that stay where they are still", () => {
    const parent = list("a", "b");
    createLayoutAnimation().animate(() => {
      parent.append(item("c"));
    })();
    expect(firstOn(byId("c")).keyframes).toStrictEqual([
      { opacity: "0", transform: "scale(0.95)" },
      { opacity: "1", transform: "none" },
    ]);
    expect(playedOn(byId("a"))).toHaveLength(0);
  });

  it("fades out a hidden copy of a removed element where it was, then takes the copy away", () => {
    list("a", "b");
    createLayoutAnimation().animate(() => {
      byId("a").remove();
    })();
    const ghost = ghostPlayed();
    expect(ghost.keyframes.at(-1)).toStrictEqual({
      opacity: "0",
      transform: "scale(0.95)",
    });
    expect(ghost.options.duration).toBe(250);
    expect(ghost.element.id).toBe("");
    expect(ghost.element.dataset["motionId"]).toBeUndefined();
    expect(document.body.contains(ghost.element)).toBe(true);
    ghost.animation.end();
    expect(document.body.contains(ghost.element)).toBe(false);
  });

  it("runs a change nested in another change once, inside the outer one", () => {
    const parent = list("a");
    const layout = createLayoutAnimation();
    const add = layout.animate((id: string) => {
      parent.append(item(id));
    });
    layout.animate(() => {
      add("b");
    })();
    expect(parent.children).toHaveLength(2);
    expect(playedOn(byId("b"))).toHaveLength(1);
  });
});
