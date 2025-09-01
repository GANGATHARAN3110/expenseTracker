const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require('path');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

// Load environment variables
dotenv.config();

const db = require("./config/db");
const logger = require("./config/logger");
const requestLogger = require("./middleware/loggerMiddleware");
const requestIdMiddleware = require("./middleware/requestId");

// Routes
const userRoutes = require("./controllers/user/userRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views', 'users'));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // For form data
app.use(cookieParser()); // For handling cookies
app.use(cors());
app.use(requestIdMiddleware);
app.use(requestLogger);

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API Routes
app.use("/api/users", userRoutes);

// Web Routes (for EJS views)
app.get("/", (req, res) => {
  res.redirect('/login');
});

app.get("/register", (req, res) => {
  const error = req.query.error;
  res.render("register", { error });
});

app.get("/login", (req, res) => {
  const error = req.query.error;
  const registered = req.query.registered;
  res.render("login", { error, registered });
});

app.get("/dashboard", (req, res) => {
  // In a real application, you'd verify the token from cookie
  const username = "User"; // This should come from token validation
  const email = "user@example.com"; // This should come from user data
  res.render("dashboard", { username, email });
});

app.get("/logout", (req, res) => {
  res.clearCookie('token');
  res.redirect('/login');
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  logger.warn("404 - Route not found: %s %s", req.method, req.originalUrl);
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  logger.error("Unhandled error: %s", err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// Database connection & server start
const startServer = async () => {
  try {
    // Test database connection
    const connection = await db.getConnection();
    logger.info("✅ Database connected successfully!");
    connection.release();

    // Start server
    app.listen(PORT, () => {
      logger.info(`🚀 Server running on http://localhost:${PORT}`);
      logger.info(`📚 API Documentation available at http://localhost:${PORT}/api-docs`);
    });
  } catch (err) {
    logger.error("❌ Database connection failed: %s", err.message);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Shutting down server...');
  await db.end();
  process.exit(0);
});

startServer();