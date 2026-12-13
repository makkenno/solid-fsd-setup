import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { followHeight } from "./follow-height.ts";

vi.mock("styled-system/tokens", () => ({
  token: (path: string) =>
    ({
      "durations.base": "350ms",
      "easings.outQuint": "cubic-bezier(0.22, 1, 0.36, 1)",
    })[path] ?? "",
}));

let resized: (() => void) | undefined;
const disconnect = vi.fn<() => void>();
let height = 100;
let played: { element: Element; keyframes: Keyframe[]; cancel: () => void }[] =
  [];

beforeEach(() => {
  played = [];
  height = 100;
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resized = callback;
      }
      observe() {
        resized?.();
      }
      disconnect = disconnect;
    }
  );
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    () => new DOMRect(0, 0, 200, height)
  );
  Object.defineProperty(Element.prototype, "animate", {
    configurable: true,
    value: function animate(this: Element, keyframes: Keyframe[]) {
      const entry = { cancel: vi.fn<() => void>(), element: this, keyframes };
      played.push(entry);
      return { cancel: entry.cancel, playState: "running" };
    },
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const setUp = (clip = false) => {
  const outer = document.createElement("div");
  const content = document.createElement("div");
  outer.append(content);
  return { outer, stop: followHeight(outer, content, clip) };
};

describe("followHeight: growing and shrinking", () => {
  it("does not animate the height it first sees", () => {
    setUp();
    expect(played).toHaveLength(0);
  });

  it("animates the outer box from the old height to the new one", () => {
    const { outer } = setUp();
    height = 160;
    resized?.();
    expect(played[0]?.element).toBe(outer);
    expect(played[0]?.keyframes).toStrictEqual([
      { height: "100px", overflow: "visible" },
      { height: "160px", overflow: "visible" },
    ]);
  });

  it("clips what overflows while it runs when asked to", () => {
    setUp(true);
    height = 160;
    resized?.();
    expect(played[0]?.keyframes[0]).toStrictEqual({
      height: "100px",
      overflow: "clip",
    });
  });
});

describe("followHeight: changes during and after", () => {
  it("turns around from the height on screen when the content changes again", () => {
    setUp();
    height = 160;
    resized?.();
    height = 130;
    resized?.();
    expect(played[0]?.cancel).toHaveBeenCalledOnce();
    expect(played[1]?.keyframes[0]).toStrictEqual({
      height: "130px",
      overflow: "visible",
    });
  });

  it("changes the height at once when less motion is asked for", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    setUp();
    height = 160;
    resized?.();
    expect(played).toHaveLength(0);
  });

  it("stops following and cancels a running animation when stopped", () => {
    const { stop } = setUp();
    height = 160;
    resized?.();
    stop();
    expect(disconnect).toHaveBeenCalled();
    expect(played[0]?.cancel).toHaveBeenCalledOnce();
  });
});
