const logger = require("../config/logger");

const requestLogger = (req, res, next) => {
  const start = Date.now();

  // When response finishes
  res.on("finish", () => {
    const duration = Date.now() - start; // time in ms
    logger.info(
      "%s %s %d %dms",
      req.method,
      req.originalUrl,
      res.statusCode,
      duration
    );
  });

  next();
};

module.exports = requestLogger;
