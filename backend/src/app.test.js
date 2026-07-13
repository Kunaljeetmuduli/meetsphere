import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "./app.js";

describe("API shell", () => {
  it("returns a healthy service response and request ID", async () => {
    const response = await request(app).get("/api/health").expect(200);
    expect(response.body).toEqual({ status: "ok", service: "meetsphere-api" });
    expect(response.headers["x-request-id"]).toBeTruthy();
  });

  it("returns the standardized not-found contract", async () => {
    const response = await request(app).get("/api/missing").expect(404);
    expect(response.body.code).toBe("NOT_FOUND");
    expect(response.body.requestId).toBeTruthy();
  });
});

