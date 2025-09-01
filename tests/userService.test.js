const userService = require("../controllers/user/userService");
const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Mock dependencies
jest.mock("../config/db", () => ({
  query: jest.fn(),
}));
jest.mock("bcryptjs");
jest.mock("jsonwebtoken");
jest.mock("../config/logger", () => ({
  error: jest.fn(),
  info: jest.fn(),
}));

describe("UserService", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("registerUser should hash password and save user", async () => {
    const user = { username: "test", password: "password" };
    const hashedPassword = "hashedPassword";

    bcrypt.hash.mockResolvedValue(hashedPassword);
    db.query.mockImplementation((query, values, callback) =>
      callback(null, { insertId: 1 })
    );

    const result = await userService.registerUser(user);

    expect(bcrypt.hash).toHaveBeenCalledWith("password", 10);
    expect(result).toEqual({ id: 1, username: "test" });
  });

  test("loginUser should return token for valid credentials", async () => {
    const user = { username: "test", password: "password" };
    const hashedPassword = "hashedPassword";

    db.query.mockImplementation((query, values, callback) =>
      callback(null, [{ id: 1, username: "test", password: hashedPassword }])
    );

    bcrypt.compare.mockResolvedValue(true);
    jwt.sign.mockReturnValue("mocked-token");

    const result = await userService.loginUser(user);

    expect(bcrypt.compare).toHaveBeenCalledWith("password", hashedPassword);
    expect(result).toBe("mocked-token");
  });

  test("loginUser should return null for invalid credentials", async () => {
    const user = { username: "wrong", password: "wrong" };

    db.query.mockImplementation((query, values, callback) =>
      callback(null, [])
    );

    const result = await userService.loginUser(user);

    expect(result).toBeNull();
  });
});
