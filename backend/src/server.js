/**
 * @module backend/src/server
 * @description Starts the Express API and connects to MongoDB.
 */
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const path = require("path");
const createAuthRouter = require("./routes/auth");
const createChatRouter = require("./routes/chat");
const createConversationsRouter = require("./routes/conversations");

dotenv.config();

// Load database and token settings, requiring an explicit signing key in production.
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/gorbachev";
if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be configured in production");
}
const jwtSecret = process.env.JWT_SECRET || "development-only-change-this-secret";

mongoose
    .connect(mongoUri)
    .then(logDatabaseConnected)
    .catch(logDatabaseConnectionFailure);

/**
 * Log successful connection to the configured MongoDB database.
 * @returns {void}
 */
function logDatabaseConnected() {
    console.log("MongoDB connected");
}

/**
 * Report a MongoDB connection failure without stopping the HTTP server startup.
 * @param {Error} error
 * @returns {void}
 */
function logDatabaseConnectionFailure(error) {
    console.error("MongoDB connection failed:", error);
}

// Configure JSON bodies, cookie parsing, and credentialed frontend requests.
const app = express();
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());
app.use("/pictures", express.static(path.join(__dirname, "..", "pictures"), {
    dotfiles: "deny",
    index: false,
    setHeaders: setPictureResponseHeaders
}));

app.use("/api", createAuthRouter(jwtSecret));
app.use("/api", createConversationsRouter(jwtSecret));
app.use("/api", createChatRouter(jwtSecret));

const PORT = process.env.PORT || 5000;

/**
 * Add a defensive header to responses for backend-hosted picture assets.
 * @param {Object} res Express response.
 * @returns {void}
 */
function setPictureResponseHeaders(res) {
    res.setHeader("X-Content-Type-Options", "nosniff");
}

/**
 * Log the configured port after Express starts accepting requests.
 * @returns {void}
 */
function logServerStarted() {
    console.log(`Server running on port ${PORT}`);
}

app.listen(PORT, logServerStarted);
