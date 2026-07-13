import { beforeEach, describe, expect, it, vi } from "vitest";

const supabaseMocks = vi.hoisted(() => ({ getSupabaseAdmin: vi.fn() }));
vi.mock("../config/supabase.js", () => supabaseMocks);

import { protectRoute } from "./auth.middleware.js";

const createResponse = () => ({
  status: vi.fn().mockReturnThis(),
  json: vi.fn().mockReturnThis(),
});

describe("authentication middleware", () => {
  beforeEach(() => vi.clearAllMocks());

  it("rejects requests without a bearer token", async () => {
    const response = createResponse();
    await protectRoute({ headers: {}, requestId: "request-1" }, response, vi.fn());

    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ code: "UNAUTHORIZED" }));
  });

  it("rejects expired or invalid sessions", async () => {
    supabaseMocks.getSupabaseAdmin.mockReturnValue({
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: new Error("expired") }) },
    });
    const response = createResponse();
    await protectRoute({ headers: { authorization: "Bearer expired" }, requestId: "request-2" }, response, vi.fn());

    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ message: "Session is invalid or expired" }));
  });

  it("attaches the verified Supabase user to the request", async () => {
    const user = { id: "user-1", email: "user@example.com", app_metadata: { role: "admin" }, user_metadata: { full_name: "User" } };
    supabaseMocks.getSupabaseAdmin.mockReturnValue({
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user }, error: null }) },
    });
    const request = { headers: { authorization: "Bearer valid" } };
    const next = vi.fn();

    await protectRoute(request, createResponse(), next);

    expect(request.user).toEqual(expect.objectContaining({ id: "user-1", app_metadata: { role: "admin" } }));
    expect(request.authToken).toBe("valid");
    expect(next).toHaveBeenCalledOnce();
  });
});
