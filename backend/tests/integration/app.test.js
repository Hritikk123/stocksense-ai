
import { describe, it, expect } from "vitest";
import request from "supertest";

import app from "../../src/app.js";

describe("Application Integration Tests", () => {
  describe("GET /api/health", () => {
    it("should return a successful health check response", async () => {
      const response = await request(app)
        .get("/api/health");

      expect(response.status).toBe(200);
      expect(response.body.status).toBe("success");
      expect(response.body.message).toContain("backend is healthy");
      expect(response.body).toHaveProperty("environment");
    });
  });

  describe("GET /", () => {
    it("should return the backend welcome message", async () => {
      const response = await request(app)
        .get("/");

      expect(response.status).toBe(200);
      expect(response.text).toContain("Welcome to");
    });
  });

  describe("Unknown routes", () => {
    it("should return 404 for an undefined endpoint", async () => {
      const response = await request(app)
        .get("/api/this-route-does-not-exist");

      expect(response.status).toBe(404);
      expect(response.body.status).toBe("error");
    });
  });
});
