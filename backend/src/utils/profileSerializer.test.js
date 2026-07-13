import { describe, expect, it } from "vitest";
import { serializeAuthUser } from "./profileSerializer.js";

describe("serializeAuthUser", () => {
  it("reads authorization role only from app metadata", () => {
    const authUser = { id: "user-1", email: "admin@example.com", app_metadata: { role: "admin" }, user_metadata: { role: "user" } };
    const result = serializeAuthUser(authUser, null);
    expect(result.role).toBe("admin");
  });
});

