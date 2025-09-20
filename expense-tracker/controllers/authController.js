const logger = require("../utils/logger");
const { registerUser, loginUser } = require("../services/authService");
const { sendMail } = require("../utils/mailer");

async function register(req, res) {
  try {
    const { email, password, username, firstname, lastname } = req.body;
    if (!email || !password || !username) {
      logger.warn({ body: req.body }, "Missing required fields for registration");
      return res.status(400).json({ message: "Email, password, and username are required" });
    }

    const user = await registerUser(email, password, username, firstname, lastname);
    logger.info({ user_id: user.user_id }, "User registered successfully");

    await sendMail(
      email,
      "Welcome 🎉",
      `Hi ${username}, welcome to our app!`,
      `<h3>Hi ${username},</h3><p>Thanks for registering!</p>`
    );

    res.status(201).json({ message: "User registered successfully. Email sent.", user });
  } catch (err) {
    logger.error(err, "Failed to register user");
    res.status(400).json({ message: err.message });
  }
}

async function login(req, res) {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      logger.warn("Missing login credentials");
      return res.status(400).json({ message: "Email/username and password are required" });
    }

    const user = await loginUser(identifier, password);
    logger.info({ user_id: user.user_id }, "User logged in successfully");
    res.status(200).json({ message: "Login successful", user });
  } catch (err) {
    logger.error(err, "Failed login attempt");
    res.status(400).json({ message: err.message });
  }
}

module.exports = { register, login };
