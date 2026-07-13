import { beforeEach, describe, expect, it, vi } from "vitest";

const supabaseMocks = vi.hoisted(() => ({ getSupabaseAdmin: vi.fn() }));
vi.mock("../config/supabase.js", () => supabaseMocks);

import { requireActiveAccount, requireAdmin } from "./account.middleware.js";

const createResponse = () => ({
  status: vi.fn().mockReturnThis(),
  json: vi.fn().mockReturnThis(),
});

const mockProfileResult = (result) => {
  const maybeSingle = vi.fn().mockResolvedValue(result);
  const eq = vi.fn().mockReturnValue({ maybeSingle });
  const select = vi.fn().mockReturnValue({ eq });
  supabaseMocks.getSupabaseAdmin.mockReturnValue({ from: vi.fn().mockReturnValue({ select }) });
};

describe("account authorization", () => {
  beforeEach(() => vi.clearAllMocks());

  it("allows active onboarded accounts", async () => {
    mockProfileResult({ data: { account_status: "active", is_onboarded: true }, error: null });
    const next = vi.fn();

    await requireActiveAccount({ user: { id: "user-1" } }, createResponse(), next);

    expect(next).toHaveBeenCalledOnce();
  });

  it("rejects incomplete onboarding with a stable error code", async () => {
    mockProfileResult({ data: { account_status: "active", is_onboarded: false }, error: null });
    const response = createResponse();

    await requireActiveAccount({ user: { id: "user-1" }, requestId: "request-1" }, response, vi.fn());

    expect(response.status).toHaveBeenCalledWith(403);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ code: "ONBOARDING_REQUIRED" }));
  });

  it("rejects suspended accounts with a stable error code", async () => {
    mockProfileResult({ data: { account_status: "suspended", is_onboarded: true }, error: null });
    const response = createResponse();

    await requireActiveAccount({ user: { id: "user-1" }, requestId: "request-1" }, response, vi.fn());

    expect(response.status).toHaveBeenCalledWith(403);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ code: "ACCOUNT_SUSPENDED" }));
  });

  it("trusts only app metadata for administrator access", () => {
    const response = createResponse();
    const next = vi.fn();
    requireAdmin({ user: { app_metadata: { role: "admin" }, user_metadata: { role: "user" } } }, response, next);
    expect(next).toHaveBeenCalledOnce();

    const deniedResponse = createResponse();
    requireAdmin({ user: { app_metadata: {}, user_metadata: { role: "admin" } }, requestId: "request-2" }, deniedResponse, vi.fn());
    expect(deniedResponse.json).toHaveBeenCalledWith(expect.objectContaining({ code: "ADMIN_REQUIRED" }));
  });
});
