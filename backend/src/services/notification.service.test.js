import { describe, expect, it } from "vitest";

import { shouldDeliverNotification } from "./notification.service.js";

describe("notification preferences", () => {
  it("uses enabled defaults when no preference row exists", () => {
    expect(shouldDeliverNotification("friend_request_received", null)).toBe(true);
  });

  it("suppresses mapped notification categories when disabled", () => {
    expect(shouldDeliverNotification("call_started", { calls: false })).toBe(false);
    expect(shouldDeliverNotification("practice_session_created", { practice_sessions: false })).toBe(false);
  });

  it("always delivers moderation warnings", () => {
    expect(shouldDeliverNotification("account_warning", { calls: false })).toBe(true);
  });
});
