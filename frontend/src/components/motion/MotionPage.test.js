import { describe, expect, it } from "vitest";

import { getPageMotion } from "./pageMotion";

describe("getPageMotion", () => {
  it("uses the expressive route transition by default", () => {
    expect(getPageMotion(false)).toMatchObject({ initial: { opacity: 0, y: 8 }, transition: { duration: 0.28 } });
  });

  it("removes movement and duration for reduced motion", () => {
    expect(getPageMotion(true)).toMatchObject({ initial: { opacity: 0, y: 0 }, exit: { opacity: 0, y: 0 }, transition: { duration: 0 } });
  });
});
