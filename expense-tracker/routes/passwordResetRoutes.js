const express = require("express");
const {
  requestOtp,
  verifyOtp,
  resetPassword,
} = require("../controllers/passwordResetController");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: PasswordReset
 *   description: Password reset via OTP
 */

/**
 * @swagger
 * /api/password/request-otp:
 *   post:
 *     summary: Request OTP for password reset
 *     tags: [PasswordReset]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *     responses:
 *       200:
 *         description: OTP sent
 */
router.post("/request-otp", requestOtp);

/**
 * @swagger
 * /api/password/verify-otp:
 *   post:
 *     summary: Verify OTP
 *     tags: [PasswordReset]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp]
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               otp:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: OTP is valid
 */
router.post("/verify-otp", verifyOtp);

/**
 * @swagger
 * /api/password/reset:
 *   post:
 *     summary: Reset password using OTP
 *     tags: [PasswordReset]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp, newPassword]
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               otp:
 *                 type: string
 *                 example: "123456"
 *               newPassword:
 *                 type: string
 *                 example: "newStrongPassword"
 *     responses:
 *       200:
 *         description: Password reset successful
 */
router.post("/reset", resetPassword);

module.exports = router;
