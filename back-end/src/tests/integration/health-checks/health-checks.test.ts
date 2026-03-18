import { describe, it, expect } from "vitest";
import request from "supertest";
import { getTestApp } from "../../setup.js";

describe("Health Checks", () => {
  it("returns OK status", async () => {
    const res = await request(getTestApp()).get("/health_checks");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "OK" });
  });
});
