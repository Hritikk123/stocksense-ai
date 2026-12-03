
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from "vitest";

import request from "supertest";
import jwt from "jsonwebtoken";

import app from "../../src/app.js";
import User from "../../src/models/User.js";
import env from "../../src/config/env.js";

const { JWT_SECRET } = env;

describe("External Stock API - Authentication and Validation", () => {
  const fakeUser = {
    _id: "654321abcdef123456789012",
    name: "Test User",
    email: "test@example.com",
    role: "user",
    active: true
  };

  const generateToken = (expiresIn = "1h") => {
    return jwt.sign(
      { sub: fakeUser._id },
      JWT_SECRET,
      { expiresIn }
    );
  };

  beforeEach(() => {
    vi.spyOn(User, "findById").mockResolvedValue(fakeUser);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Authentication", () => {
    it("should reject requests without an authorization token", async () => {
      const response = await request(app)
        .get("/api/external-stocks/search?keywords=apple");

      expect(response.status).toBe(401);
      expect(response.body.status).toBe("error");
      expect(response.body.message).toContain("provide a token");
    });

    it("should reject an invalid JWT token", async () => {
      const response = await request(app)
        .get("/api/external-stocks/search?keywords=apple")
        .set("Authorization", "Bearer invalid-token");

      expect(response.status).toBe(401);
      expect(response.body.message).toContain("Invalid or expired token");
    });

    it("should reject an expired JWT token", async () => {
      const expiredToken = generateToken("-1s");

      const response = await request(app)
        .get("/api/external-stocks/search?keywords=apple")
        .set("Authorization", `Bearer ${expiredToken}`);

      expect(response.status).toBe(401);
      expect(response.body.message).toContain("Invalid or expired token");
    });

    it("should reject requests from inactive users", async () => {
      User.findById.mockResolvedValue({
        ...fakeUser,
        active: false
      });

      const token = generateToken();

      const response = await request(app)
        .get("/api/external-stocks/search?keywords=apple")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(403);
      expect(response.body.message).toContain("account is inactive");
    });
  });

  describe("Search validation", () => {
    it("should reject search requests without keywords", async () => {
      const token = generateToken();

      const response = await request(app)
        .get("/api/external-stocks/search")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(400);
      expect(response.body.status).toBe("fail");
      expect(response.body.message).toBe("Validation failed");
    });

    it("should reject search keywords shorter than two characters", async () => {
      const token = generateToken();

      const response = await request(app)
        .get("/api/external-stocks/search?keywords=a")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(400);
      expect(response.body.status).toBe("fail");
    });
  });

  describe("Stock symbol validation", () => {
    it("should reject stock symbols containing invalid characters", async () => {
      const token = generateToken();

      const response = await request(app)
        .get("/api/external-stocks/AA%24PL/daily")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(400);
      expect(response.body.status).toBe("fail");
    });

    it("should reject stock symbols longer than 15 characters", async () => {
      const token = generateToken();

      const response = await request(app)
        .get("/api/external-stocks/ABCDEFGHIJKLMNOP/daily")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(400);
      expect(response.body.status).toBe("fail");
    });
  });
});
