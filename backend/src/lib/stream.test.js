import { describe, expect, it } from "vitest";

import { directChannelId, getStreamTokenExpiration } from "./stream.js";

describe("Stream security helpers", () => {
  it("creates one-hour token expirations", () => {
    expect(getStreamTokenExpiration(1_700_000_000)).toBe(1_700_003_600);
  });

  it("creates the same direct channel ID in either user order", () => {
    expect(directChannelId("user-b", "user-a")).toBe("user-a-user-b");
    expect(directChannelId("user-a", "user-b")).toBe("user-a-user-b");
  });
});
