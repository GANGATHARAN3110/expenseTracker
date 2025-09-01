const userRoutes = require("./user/userRoutes");

module.exports = (app) => {
    app.use("/api/users", userRoutes)
}