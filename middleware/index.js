const express = require("express");
const cookieParser = require('cookie-parser');
const cors = require("cors");
const requestLogger = require("./loggerMiddleware");
const requestIdMiddleware = require("./requestId");

module.exports = function(app) {
    // Middleware
    app.use(express.json());
    app.use(express.urlencoded({ extended: true })); // For form data
    app.use(cookieParser()); // For handling cookies
    app.use(cors());
    app.use(requestIdMiddleware);
    app.use(requestLogger);
}