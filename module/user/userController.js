const userService = require("./userService.js");
const logger = require("../../config/logger");

class UserController {
  async registerUser(req, res) {
    try {
      // Handle form data from EJS and JSON from API
      const userData = {
        first_name: req.body.firstName || req.body.first_name,
        last_name: req.body.lastName || req.body.last_name,
        username: req.body.username,
        password: req.body.password,
        role_id: req.body.role === 'admin' ? 1 : 2 // Convert role string to role_id
      };

      // Basic validation
      if (!userData.first_name || !userData.last_name || !userData.username || !userData.password) {
        return res.status(400).json({ error: "All fields are required" });
      }

      if (userData.password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters long" });
      }

      const newUser = await userService.registerUser(userData);
      logger.info("User registered: %s", newUser.username);
      
      // Handle both form submission and API calls
      if (req.headers['content-type']?.includes('application/json')) {
        res.status(201).json({ message: "User registered successfully", user: newUser });
      } else {
        // Redirect to login page for form submission
        res.redirect('/login?registered=true');
      }
    } catch (err) {
      logger.error("Register error: %s", err.message);
      
      if (err.message === "Username already exists") {
        return res.status(409).json({ error: "Username already exists" });
      }
      
      if (req.headers['content-type']?.includes('application/json')) {
        res.status(500).json({ error: "Internal server error" });
      } else {
        res.redirect('/register?error=registration_failed');
      }
    }
  }

  async loginUser(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }

      const token = await userService.loginUser({ username, password });
      if (!token) {
        logger.warn("Login failed for username: %s", username);
        
        if (req.headers['content-type']?.includes('application/json')) {
          return res.status(401).json({ error: "Invalid credentials" });
        } else {
          return res.redirect('/login?error=invalid_credentials');
        }
      }
      
      logger.info("User logged in: %s", username);
      
      if (req.headers['content-type']?.includes('application/json')) {
        res.json({ token, message: "Login successful" });
      } else {
        // Set token in cookie for web interface (optional)
        res.cookie('token', token, { httpOnly: true });
        res.redirect('/dashboard');
      }
    } catch (err) {
      logger.error("Login error: %s", err.message);
      
      if (req.headers['content-type']?.includes('application/json')) {
        res.status(500).json({ error: "Internal server error" });
      } else {
        res.redirect('/login?error=server_error');
      }
    }
  }

  async getAllUsers(req, res) {
    try {
      const users = await userService.getAllUsers();
      logger.info("Fetched all users");
      res.json({ users, count: users.length });
    } catch (err) {
      logger.error("Error fetching users: %s", err.message);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  async getUserByUsername(req, res) {
    try {
      const { username } = req.params;
      
      if (!username) {
        return res.status(400).json({ error: "Username parameter is required" });
      }

      const user = await userService.getUserByUsername(username);
      if (!user) {
        logger.warn("User not found: %s", username);
        return res.status(404).json({ error: "User not found" });
      }
      
      res.json({ user });
    } catch (err) {
      logger.error("Error fetching user: %s", err.message);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  async updateUser(req, res) {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(id)) {
        return res.status(400).json({ error: "Valid user ID is required" });
      }

      const updatedUser = await userService.updateUser(id, req.body);
      if (!updatedUser) {
        logger.warn("Update failed for user id: %s", id);
        return res.status(404).json({ error: "User not found or no fields to update" });
      }
      
      logger.info("User updated: %s", updatedUser.username);
      res.json({ message: "User updated successfully", user: updatedUser });
    } catch (err) {
      logger.error("Error updating user: %s", err.message);
      
      if (err.message === "Invalid role_id") {
        return res.status(400).json({ error: "Invalid role_id provided" });
      }
      
      res.status(500).json({ error: "Internal server error" });
    }
  }

  async deleteUser(req, res) {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(id)) {
        return res.status(400).json({ error: "Valid user ID is required" });
      }

      const deleted = await userService.deleteUser(id);
      if (!deleted) {
        logger.warn("Delete failed for user id: %s", id);
        return res.status(404).json({ error: "User not found" });
      }
      
      logger.info("User deleted, id: %s", id);
      res.json({ message: "User deleted successfully" });
    } catch (err) {
      logger.error("Error deleting user: %s", err.message);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  async validateForm(Body) {
    const errors = []

    return errors
  }
}

module.exports = new UserController();