const express = require("express");
const dotenv = require("dotenv");
const pool = require("./config/db");

// Routes
const authRoutes = require("./routes/authRoutes");
const groupMemberRoutes = require("./routes/groupMemberRoutes");
 const groupRoutes = require("./routes/groupRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const settlementRoutes = require("./routes/settlementRoutes");
const activityRoutes = require("./routes/activityRoutes");
const passswordResetRoutes = require("./routes/passwordResetRoutes");

// Swagger
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./utils/swagger"); 

// For debugging purposes, log the imported routes
console.log("authRoutes:", authRoutes);
// console.log("groupMemberRoutes:", groupMemberRoutes);
// console.log("groupRoutes:", groupRoutes);
// console.log("expenseRoutes:", expenseRoutes);
// console.log("settlementRoutes:", settlementRoutes);
// console.log("activityRoutes:", activityRoutes);
console.log("passswordResetRoutes:", passswordResetRoutes);

dotenv.config();
const app = express();

// Middleware
app.use(express.json());

// Swagger route
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/group-members", groupMemberRoutes);
app.use("/api/group", groupRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/settlements", settlementRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/password", passswordResetRoutes);
// Health check
app.get("/", (req, res) => {
  res.send("Expense Tracker API is running...");
});

const PORT = process.env.PORT || 3000;

// Start server only if DB is connected
const startServer = async () => {
  try {
    const connection = await pool.getConnection();
    console.log("MySQL connected successfully");
    connection.release();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Swagger docs: http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    console.error("MySQL connection failed:", error.message);
    process.exit(1);
  }
};

startServer();
