const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");

async function connect() {

    const isCloud = process.env.DB_SSL === "true";

    const config = {
        host: process.env.DB_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME || "reviewdesk_ai",
        charset: "utf8mb4",
        waitForConnections: true,
        connectionLimit: 5,
        connectTimeout: 15000
    };

    if (isCloud) {
        config.ssl = {
            rejectUnauthorized: true
        };

        if (process.env.DB_SSL_CA) {
            config.ssl.ca = process.env.DB_SSL_CA.replace(
                /\\n/g, "\n"
            );
        }
    }

    const pool = mysql.createPool(config);

    try {
        await pool.query("SELECT 1");

        console.log("MySQL connected successfully");

        const schema = fs.readFileSync(
            path.join(__dirname, "../schema.sql"),
            "utf8"
        );

        const statements = schema
            .split(";")
            .map(statement => statement.trim())
            .filter(Boolean);

        for (const statement of statements) {
            await pool.query(statement);
        }

        console.log("Database tables initialized");

        return pool;

    } catch (error) {
        await pool.end();
        throw error;
    }
}

module.exports = connect;