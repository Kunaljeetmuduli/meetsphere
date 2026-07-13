import { describe, expect, it } from "vitest";

import { getMessageTarget } from "./routing";

describe("getMessageTarget", () => {
  it("keeps the inbox unselected at the messages root", () => {
    expect(getMessageTarget("")).toBeNull();
  });

  it("selects the first route segment as the conversation partner", () => {
    expect(getMessageTarget("partner-42")).toBe("partner-42");
    expect(getMessageTarget("partner-42/thread")).toBe("partner-42");
  });
});
