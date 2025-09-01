const userController = require("../controllers/user/userController");
const userService = require("../controllers/user/userService");

// Mock dependencies
jest.mock("../controllers/user/userService");
jest.mock("../config/logger", () => ({
  error: jest.fn(),
  info: jest.fn(),
}));

describe("UserController", () => {
  let mockReq, mockRes;

  beforeEach(() => {
    mockReq = { body: { name: "John", email: "john@example.com" } };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  describe("registerUser", () => {
    it("should register a user successfully", async () => {
      const mockUser = { id: 1, ...mockReq.body };
      userService.registerUser.mockResolvedValue(mockUser);

      await userController.registerUser(mockReq, mockRes);

      expect(userService.registerUser).toHaveBeenCalledWith(mockReq.body);
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "User registered successfully",
        user: mockUser,
      });
    });

    it("should handle errors", async () => {
      userService.registerUser.mockRejectedValue(new Error("DB error"));

      await userController.registerUser(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Internal server error",
      });
    });
  });
});
