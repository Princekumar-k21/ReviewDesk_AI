require("dotenv").config({
    path: require("path").join(__dirname, ".env"),
    quiet: true
});

const express = require("express");
const path = require("path");
const app = require("./src/app");
const connect = require("./src/db");

const PORT = process.env.PORT || 5050;

// Serve React frontend
app.use(express.static(
    path.join(__dirname, "../frontend/dist")
));

// Demo mode
app.locals.demo = process.argv.includes("--demo");

// Health check
app.get("/health", async (req, res) => {
    try {
        if (!app.locals.demo) {
            await app.locals.db.query("SELECT 1");
        }

        res.status(200).json({
            status: "OK",
            message: "Server is running"
        });

    } catch (error) {
        res.status(500).json({
            status: "Database connection failed"
        });
    }
});

const ready = app.locals.demo
    ? Promise.resolve(require("./src/demo"))
    : connect();

ready.then(pool => {

    app.locals.db = pool;

    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server running on port ${PORT}`);
    });

}).catch(error => {

    console.error("Database connection failed");
    console.error("Error Code:", error.code);
    console.error("Error Number:", error.errno);
    console.error("SQL State:", error.sqlState);
    console.error("Error Message:", error.message);

    process.exitCode = 1;
});