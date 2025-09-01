const jwt = require("jsonwebtoken");
const db = require("../config/db");
const logger = require("../config/logger");

const authMiddleware = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      const token = req.header("Authorization")?.replace("Bearer ", "");
      
      if (!token) {
        logger.warn("Access denied - No token provided");
        return res.status(401).json({ error: "Access denied. No token provided." });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user with role information
      const [userRows] = await db.query(`
        SELECT u.*, r.name as role_name, rp.permissions 
        FROM users u 
        JOIN roles r ON u.role_id = r.id 
        LEFT JOIN role_permissions rp ON r.id = rp.role_id 
        WHERE u.id = ?
      `, [decoded.id]);

      if (userRows.length === 0) {
        logger.warn("User not found for token");
        return res.status(401).json({ error: "Invalid token" });
      }

      const user = userRows[0];
      req.user = user;

      // Check permissions if required
      if (requiredPermission) {
        const permissions = user.permissions ? JSON.parse(user.permissions) : [];
        
        if (!permissions.includes(requiredPermission) && user.role_name !== 'admin') {
          logger.warn(`Access denied for user ${user.username} - Missing permission: ${requiredPermission}`);
          return res.status(403).json({ error: "Access denied. Insufficient permissions." });
        }
      }

      logger.info(`User ${user.username} authenticated successfully`);
      next();
    } catch (err) {
      logger.error("Auth middleware error: %s", err.message);
      res.status(401).json({ error: "Invalid token" });
    }
  };
};

module.exports = authMiddleware;