const db = require("../../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const logger = require("../../config/logger");

class UserService {
  async registerUser({ first_name, last_name, username, password, role_id = 2 }) {
    try {
      // Check if username already exists
      const [existingUser] = await db.query("SELECT id FROM users WHERE username = ?", [username]);
      if (existingUser.length > 0) {
        throw new Error("Username already exists");
      }

      // Validate role_id exists
      const [roleExists] = await db.query("SELECT id FROM roles WHERE id = ?", [role_id]);
      if (roleExists.length === 0) {
        throw new Error("Invalid role_id");
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const [result] = await db.query(
        "INSERT INTO users (first_name, last_name, username, password, role_id) VALUES (?, ?, ?, ?, ?)",
        [first_name, last_name, username, hashedPassword, role_id]
      );
      
      logger.info("User inserted in DB: %s", username);
      return { id: result.insertId, first_name, last_name, username, role_id };
    } catch (err) {
      logger.error("Register Service Error: %s", err.message);
      throw err;
    }
  }

  async loginUser({ username, password }) {
    try {
      const [rows] = await db.query(`
        SELECT u.*, r.name as role_name 
        FROM users u 
        JOIN roles r ON u.role_id = r.id 
        WHERE u.username = ?
      `, [username]);
      
      if (rows.length === 0) {
        logger.warn("Login attempt with non-existent username: %s", username);
        return null;
      }

      const user = rows[0];
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        logger.warn("Invalid password attempt for username: %s", username);
        return null;
      }

      const token = jwt.sign(
        { 
          id: user.id, 
          username: user.username, 
          role_id: user.role_id,
          role_name: user.role_name 
        },
        process.env.JWT_SECRET,
        { expiresIn: "24h" }
      );

      logger.info("Token generated for user: %s", username);
      return token;
    } catch (err) {
      logger.error("Login Service Error: %s", err.message);
      throw err;
    }
  }

  async getAllUsers() {
    try {
      const [rows] = await db.query(/*sql*/`
        SELECT
          u.id, 
          u.first_name, 
          u.last_name, 
          u.username, 
          u.role_id, 
          r.name as role_name
        FROM users u 
        JOIN roles r ON u.role_id = r.id 
        ORDER BY u.id
      `);
      logger.info("Fetched all users from DB");
      return rows;
    } catch (err) {
      logger.error("Get all users error: %s", err.message);
      throw err;
    }
  }

  async getUserByUsername(username) {
    try {
      const [rows] = await db.query(`
        SELECT u.id, u.first_name, u.last_name, u.username, u.role_id, r.name as role_name
        FROM users u 
        JOIN roles r ON u.role_id = r.id 
        WHERE u.username = ?
      `, [username]);
      
      logger.info("Fetched user by username: %s", username);
      return rows[0] || null;
    } catch (err) {
      logger.error("Get user by username error: %s", err.message);
      throw err;
    }
  }

  async updateUser(id, { first_name, last_name, password, role_id }) {
    try {
      let fields = [];
      let values = [];

      if (first_name) { 
        fields.push("first_name = ?"); 
        values.push(first_name); 
      }
      if (last_name) { 
        fields.push("last_name = ?"); 
        values.push(last_name); 
      }
      if (password) { 
        const hashedPassword = await bcrypt.hash(password, 10);
        fields.push("password = ?"); 
        values.push(hashedPassword); 
      }
      if (role_id) { 
        // Validate role_id exists
        const [roleExists] = await db.query("SELECT id FROM roles WHERE id = ?", [role_id]);
        if (roleExists.length === 0) {
          throw new Error("Invalid role_id");
        }
        fields.push("role_id = ?"); 
        values.push(role_id); 
      }

      if (fields.length === 0) return null;
      values.push(id);

      const [result] = await db.query(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`, values);
      if (result.affectedRows === 0) return null;

      const [rows] = await db.query(`
        SELECT u.id, u.first_name, u.last_name, u.username, u.role_id, r.name as role_name
        FROM users u 
        JOIN roles r ON u.role_id = r.id 
        WHERE u.id = ?
      `, [id]);
      
      logger.info("Updated user id: %s", id);
      return rows[0];
    } catch (err) {
      logger.error("Update user error: %s", err.message);
      throw err;
    }
  }

  async deleteUser(id) {
    try {
      const [result] = await db.query("DELETE FROM users WHERE id = ?", [id]);
      logger.info("Deleted user id: %s", id);
      return result.affectedRows > 0;
    } catch (err) {
      logger.error("Delete user error: %s", err.message);
      throw err;
    }
  }
}

module.exports = new UserService();