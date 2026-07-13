import { describe, expect, it } from "vitest";

import { connectionListSchema, friendRequestDecisionSchema } from "./social.schema.js";

describe("connection list validation", () => {
  it("applies a bounded default page size", () => {
    expect(connectionListSchema.parse({})).toEqual({ limit: 20 });
  });

  it("coerces valid query values and accepts an ISO cursor", () => {
    const cursor = "2026-07-12T18:30:00.000Z";
    expect(connectionListSchema.parse({ cursor, limit: "50" })).toEqual({ cursor, limit: 50 });
  });

  it("rejects oversized pages and unsupported decisions", () => {
    expect(connectionListSchema.safeParse({ limit: 51 }).success).toBe(false);
    expect(friendRequestDecisionSchema.safeParse({ status: "cancelled" }).success).toBe(false);
  });
});
