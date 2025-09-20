const bcrypt = require("bcryptjs");
const pool = require("../config/db");
const jwt = require("jsonwebtoken");
require("dotenv").config();

async function registerUser(email, password, username, firstname, lastname) {
  const [existing] = await pool.query(
    "SELECT * FROM users WHERE email = ? OR username = ?",
    [email, username]
  );

  if (existing.length > 0) {
    throw new Error("User with this email or username already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const [result] = await pool.query(
    `INSERT INTO users (email, password, username, firstname, lastname) 
     VALUES (?, ?, ?, ?, ?)`,
    [email, hashedPassword, username, firstname, lastname]
  );

  return {
    user_id: result.insertId,
    email,
    username,
    firstname,
    lastname,
  };
}

async function loginUser(identifier, password) {
  const [users] = await pool.query(
    "SELECT * FROM users WHERE email = ? OR username = ?",
    [identifier, identifier]
  );

  if (users.length === 0) throw new Error("User not found");

  const user = users[0];
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error("Invalid password");

  const token = jwt.sign(
    { user_id: user.user_id, email: user.email, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  return {
    user_id: user.user_id,
    email: user.email,
    username: user.username,
    firstname: user.firstname,
    lastname: user.lastname,
    token,
  };
}

module.exports = { registerUser, loginUser };
