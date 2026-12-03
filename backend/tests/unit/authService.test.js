
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from "vitest";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../../src/models/User.js";
import authService from "../../src/services/authService.js";
import env from "../../src/config/env.js";

const { registerUser, loginUser } = authService;
const { JWT_SECRET } = env;

describe("Auth Service Unit Tests", () => {
  const userData = {
    name: "Test User",
    email: "test@example.com",
    password: "Password123!"
  };

  const savedUser = {
    _id: "654321abcdef123456789012",
    name: userData.name,
    email: userData.email,
    role: "user",
    active: true
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("registerUser", () => {
    it("should register a new user successfully", async () => {
      vi.spyOn(User, "findOne").mockResolvedValue(null);
      vi.spyOn(User, "create").mockResolvedValue(savedUser);

      const result = await registerUser(userData);

      expect(User.findOne).toHaveBeenCalledWith({
        email: userData.email
      });

      expect(User.create).toHaveBeenCalledTimes(1);

      const createArgument = User.create.mock.calls[0][0];

      expect(createArgument.name).toBe(userData.name);
      expect(createArgument.email).toBe(userData.email);
      expect(createArgument.password).not.toBe(userData.password);
      expect(createArgument.role).toBeUndefined();

      expect(result).toEqual({
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        role: savedUser.role
      });
    });

    it("should hash the password before saving", async () => {
      vi.spyOn(User, "findOne").mockResolvedValue(null);
      vi.spyOn(User, "create").mockResolvedValue(savedUser);

      await registerUser(userData);

      const savedPassword = User.create.mock.calls[0][0].password;

      expect(
        await bcrypt.compare(userData.password, savedPassword)
      ).toBe(true);
    });

    it("should reject an already registered email", async () => {
      vi.spyOn(User, "findOne").mockResolvedValue(savedUser);
      const createSpy = vi.spyOn(User, "create");

      await expect(
        registerUser(userData)
      ).rejects.toMatchObject({
        statusCode: 409,
        message: "Email is already registered"
      });

      expect(createSpy).not.toHaveBeenCalled();
    });

    it("should handle duplicate email database errors", async () => {
      vi.spyOn(User, "findOne").mockResolvedValue(null);

      vi.spyOn(User, "create").mockRejectedValue({
        code: 11000
      });

      await expect(
        registerUser(userData)
      ).rejects.toMatchObject({
        statusCode: 409,
        message: "Email is already registered"
      });
    });
  });

  describe("loginUser", () => {
    const hashedPassword = bcrypt.hashSync(
      userData.password,
      4
    );

    const loginUserRecord = {
      ...savedUser,
      password: hashedPassword
    };

    const mockLoginLookup = (user) => {
      vi.spyOn(User, "findOne").mockReturnValue({
        select: vi.fn().mockResolvedValue(user)
      });
    };

    it("should login successfully with correct credentials", async () => {
      mockLoginLookup(loginUserRecord);

      const result = await loginUser(
        userData.email,
        userData.password
      );

      expect(result.token).toBeTruthy();
      expect(result.user.email).toBe(userData.email);
      expect(result.user.role).toBe("user");

      const decoded = jwt.verify(result.token, JWT_SECRET);

      expect(decoded.sub).toBe(savedUser._id);
    });

    it("should reject a user who does not exist", async () => {
      mockLoginLookup(null);

      await expect(
        loginUser(userData.email, userData.password)
      ).rejects.toMatchObject({
        statusCode: 401,
        message: "Invalid email or password"
      });
    });

    it("should reject an incorrect password", async () => {
      mockLoginLookup(loginUserRecord);

      await expect(
        loginUser(userData.email, "WrongPassword123!")
      ).rejects.toMatchObject({
        statusCode: 401,
        message: "Invalid email or password"
      });
    });

    it("should reject an inactive account", async () => {
      mockLoginLookup({
        ...loginUserRecord,
        active: false
      });

      await expect(
        loginUser(userData.email, userData.password)
      ).rejects.toMatchObject({
        statusCode: 403,
        message: "Your account is inactive"
      });
    });

    it("should explicitly select the password field", async () => {
      const selectSpy = vi.fn().mockResolvedValue(loginUserRecord);

      vi.spyOn(User, "findOne").mockReturnValue({
        select: selectSpy
      });

      await loginUser(userData.email, userData.password);

      expect(selectSpy).toHaveBeenCalledWith("+password");
    });
  });
});
