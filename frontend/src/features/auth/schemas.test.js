import { describe, expect, it } from "vitest";
import { loginSchema, resetPasswordSchema, signupSchema } from "./schemas";

describe("authentication schemas", () => {
  it("normalizes a valid login email", () => {
    const result = loginSchema.parse({ email: "  learner@example.com ", password: "secret" });
    expect(result.email).toBe("learner@example.com");
  });

  it("requires strong signup fields and accepted terms", () => {
    const result = signupSchema.safeParse({ fullName: "A", email: "invalid", password: "short", acceptedTerms: false });
    expect(result.success).toBe(false);
    expect(result.error.issues.map((issue) => issue.path[0])).toEqual(expect.arrayContaining(["fullName", "email", "password", "acceptedTerms"]));
  });

  it("rejects mismatched reset passwords", () => {
    const result = resetPasswordSchema.safeParse({ password: "new-password", confirmPassword: "different-password" });
    expect(result.success).toBe(false);
    expect(result.error.issues[0].path).toEqual(["confirmPassword"]);
  });
});

