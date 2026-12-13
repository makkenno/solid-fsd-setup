import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { showCountChange } from "./count-change.ts";

vi.mock("styled-system/tokens", () => ({
  token: (path: string) =>
    ({
      "durations.base": "350ms",
      "easings.outQuint": "cubic-bezier(0.22, 1, 0.36, 1)",
    })[path] ?? "",
}));

const animate =
  vi.fn<(keyframes: Keyframe[], options: KeyframeAnimationOptions) => void>();

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  Object.defineProperty(Element.prototype, "animate", {
    configurable: true,
    value: animate,
  });
});

afterEach(() => {
  animate.mockReset();
  vi.unstubAllGlobals();
});

const firstKeyframe = () => animate.mock.calls[0]?.[0][0];

describe("showCountChange", () => {
  it("brings a larger number in from below", () => {
    showCountChange(document.createElement("span"), "2", "3");
    expect(firstKeyframe()).toStrictEqual({
      opacity: "0",
      transform: "translateY(40%)",
    });
  });

  it("brings a smaller number in from above", () => {
    showCountChange(document.createElement("span"), "3", "2");
    expect(firstKeyframe()).toStrictEqual({
      opacity: "0",
      transform: "translateY(-40%)",
    });
  });

  it("only fades the number in when less motion is asked for", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    showCountChange(document.createElement("span"), "2", "3");
    expect(firstKeyframe()).toStrictEqual({ opacity: "0" });
  });
});
