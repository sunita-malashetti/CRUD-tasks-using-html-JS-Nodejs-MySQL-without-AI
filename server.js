const crypto = require("node:crypto");
const path = require("node:path");
const express = require("express");
const mysql = require("mysql2/promise");
const { promisify } = require("node:util");

const app = express();
const scrypt = promisify(crypto.scrypt);
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || "127.0.0.1";
const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "crud-tasks",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

app.use(express.json({ limit: "10kb" }));
app.use(express.static(__dirname));

function validateUser(body, { requirePassword = true } = {}) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { error: "Provide user details as a JSON object." };
    }

    const firstname = typeof body.firstname === "string" ? body.firstname.trim() : "";
    const lastname = typeof body.lastname === "string" ? body.lastname.trim() : "";
    const emailID = typeof body.emailID === "string" ? body.emailID.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!firstname || firstname.length > 100) {
        return { error: "First name is required and must be 100 characters or fewer." };
    }
    if (!lastname || lastname.length > 100) {
        return { error: "Last name is required and must be 100 characters or fewer." };
    }
    if (emailID.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailID)) {
        return { error: "Enter a valid email address (maximum 254 characters)." };
    }
    if ((requirePassword || password) && (password.length < 8 || password.length > 128)) {
        return { error: "Password must be between 8 and 128 characters." };
    }

    return { value: { firstname, lastname, emailID, password } };
}

async function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const key = await scrypt(password, salt, 64);
    return `scrypt$${salt}$${key.toString("hex")}`;
}

function parseId(value) {
    if (!/^[1-9]\d*$/.test(value)) {
        return null;
    }
    const id = Number(value);
    return Number.isSafeInteger(id) ? id : null;
}

app.get("/api/users", async (request, response, next) => {
    try {
        const [users] = await pool.query(
            "SELECT id, firstname, lastname, emailID FROM users ORDER BY id DESC"
        );
        response.json(users);
    } catch (error) {
        next(error);
    }
});

app.get("/api/users/:id", async (request, response, next) => {
    const id = parseId(request.params.id);
    if (id === null) {
        return response.status(400).json({ message: "User ID must be a positive integer." });
    }

    try {
        const [users] = await pool.execute(
            "SELECT id, firstname, lastname, emailID FROM users WHERE id = ?",
            [id]
        );
        if (users.length === 0) {
            return response.status(404).json({ message: "User not found." });
        }
        response.json(users[0]);
    } catch (error) {
        next(error);
    }
});

app.post("/api/users", async (request, response, next) => {
    const validation = validateUser(request.body);
    if (validation.error) {
        return response.status(400).json({ message: validation.error });
    }

    try {
        const { firstname, lastname, emailID, password } = validation.value;
        const passwordHash = await hashPassword(password);
        const [result] = await pool.execute(
            "INSERT INTO users (firstname, lastname, emailID, password) VALUES (?, ?, ?, ?)",
            [firstname, lastname, emailID, passwordHash]
        );
        response.status(201).json({
            message: "User registered successfully.",
            user: { id: result.insertId, firstname, lastname, emailID }
        });
    } catch (error) {
        next(error);
    }
});

app.put("/api/users/:id", async (request, response, next) => {
    const id = parseId(request.params.id);
    if (id === null) {
        return response.status(400).json({ message: "User ID must be a positive integer." });
    }

    const validation = validateUser(request.body, { requirePassword: false });
    if (validation.error) {
        return response.status(400).json({ message: validation.error });
    }

    try {
        const { firstname, lastname, emailID, password } = validation.value;
        const values = [firstname, lastname, emailID];
        let query = "UPDATE users SET firstname = ?, lastname = ?, emailID = ?";
        if (password) {
            query += ", password = ?";
            values.push(await hashPassword(password));
        }
        query += " WHERE id = ?";
        values.push(id);

        const [result] = await pool.execute(query, values);
        if (result.affectedRows === 0) {
            const [users] = await pool.execute("SELECT id FROM users WHERE id = ?", [id]);
            if (users.length === 0) {
                return response.status(404).json({ message: "User not found." });
            }
        }
        response.json({
            message: "User updated successfully.",
            user: { id, firstname, lastname, emailID }
        });
    } catch (error) {
        next(error);
    }
});

app.delete("/api/users/:id", async (request, response, next) => {
    const id = parseId(request.params.id);
    if (id === null) {
        return response.status(400).json({ message: "User ID must be a positive integer." });
    }

    try {
        const [result] = await pool.execute("DELETE FROM users WHERE id = ?", [id]);
        if (result.affectedRows === 0) {
            return response.status(404).json({ message: "User not found." });
        }
        response.json({ message: "User deleted successfully." });
    } catch (error) {
        next(error);
    }
});

app.use("/api", (request, response) => {
    response.status(404).json({ message: "API endpoint not found." });
});

app.use((error, request, response, next) => {
    if (response.headersSent) {
        return next(error);
    }
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return response.status(400).json({ message: "Request body must contain valid JSON." });
    }
    if (error.type === "entity.too.large") {
        return response.status(413).json({ message: "Request body must be 10 KB or smaller." });
    }
    if (error.code === "ER_DUP_ENTRY") {
        return response.status(409).json({ message: "An account with that email address already exists." });
    }

    console.error("Request failed:", error.message);
    response.status(500).json({ message: "The server could not complete the request." });
});

async function startServer() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT,
            firstname VARCHAR(100) NOT NULL,
            lastname VARCHAR(100) NOT NULL,
            emailID VARCHAR(254) NOT NULL,
            password VARCHAR(255) NOT NULL,
            PRIMARY KEY (id),
            UNIQUE KEY users_email_unique (emailID)
        )
    `);

    app.listen(port, host, () => {
        console.log(`Server ready at http://${host}:${port}`);
    });
}

startServer().catch((error) => {
    console.error("Unable to start the server. Check your MySQL service and database configuration.", error.message);
    process.exitCode = 1;
    pool.end().catch((closeError) => console.error("Unable to close the database pool:", closeError.message));
});
