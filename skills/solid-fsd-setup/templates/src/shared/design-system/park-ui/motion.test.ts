import { describe, expect, it } from "vitest";

import { parkUiConditions } from "./conditions.ts";
import { openCloseFrom } from "./motion.ts";

describe("openCloseFrom", () => {
  it("starts an opening part from the hidden state and closes it back to that state", () => {
    const motion = openCloseFrom({ opacity: "0", translate: "0 -0.5rem" });
    const hidden = {
      _motionReduce: { scale: "none", translate: "none" },
      opacity: "0",
      translate: "0 -0.5rem",
    };
    expect(motion).toStrictEqual({
      _closed: hidden,
      _open: { _starting: hidden },
    });
  });

  it("keeps the part in place with reduced motion and leaves only the fade", () => {
    const hidden = {
      _motionReduce: { scale: "none", translate: "none" },
      opacity: "0",
      scale: "0.95",
    };
    expect(openCloseFrom({ opacity: "0", scale: "0.95" })).toStrictEqual({
      _closed: hidden,
      _open: { _starting: hidden },
    });
  });
});

describe("parkUiConditions", () => {
  it("treats Kobalte's data-expanded as open", () => {
    expect(parkUiConditions.open).toContain("[data-expanded]");
  });

  it("treats Kobalte's data-indeterminate as checked", () => {
    expect(parkUiConditions.checked).toContain("[data-indeterminate]");
  });
});
