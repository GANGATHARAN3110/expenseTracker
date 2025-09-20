const pool = require("../config/db");
const crypto = require("crypto");

// Generate OTP and store in DB
async function createPasswordReset(email) {
  // ✅ Check if user exists
  const [users] = await pool.query("SELECT user_id FROM users WHERE email = ?", [email]);
  if (users.length === 0) {
    throw new Error("Email not registered");
  }

  const otp = crypto.randomInt(100000, 999999).toString(); // 6-digit OTP
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  // Remove old OTPs for this email
  await pool.query("DELETE FROM passwordResets WHERE email = ?", [email]);

  // Insert new OTP
  await pool.query(
    "INSERT INTO passwordResets (email, otp, expiresAt) VALUES (?, ?, ?)",
    [email, otp, expiresAt]
  );

  return { otp };
}

async function validateOtp(email, otp) {
  const [rows] = await pool.query(
    "SELECT * FROM passwordResets WHERE email = ? AND otp = ? AND expiresAt > NOW()",
    [email, otp]
  );

  if (rows.length === 0) {
    throw new Error("Invalid or expired OTP");
  }
}

async function clearPasswordResets(email) {
  await pool.query("DELETE FROM passwordResets WHERE email = ?", [email]);
}

module.exports = { createPasswordReset, validateOtp, clearPasswordResets };
