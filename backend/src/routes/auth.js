/**
 * @module backend/src/routes/auth
 * @description Express routes for registration, login, logout, and sessions.
 */
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../../User.js");
const createAuthenticateUser = require("./authenticateUser");

/**
 * Build authentication endpoints for account creation, session lookup, login, and logout.
 * @param {string} jwtSecret Secret used to sign and verify session tokens.
 * @returns {Object} Express router.
 */
function createAuthRouter(jwtSecret) {
    const router = express.Router();
    const authenticateUser = createAuthenticateUser(jwtSecret);

    /**
     * Validate registration input, hash the password, and create a user account.
     * @route POST /register
     * @param {Object} req Express request.
     * @param {Object} res Express response.
     * @returns {Promise}
     */
    router.post("/register", async (req, res) => {
        try {
            const rawEmail = req.body?.email;
            const password = req.body?.password;
            const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== "string" || password.length < 4) {
                return res.status(400).json({ error: "A valid email and a password of at least 4 characters are required" });
            }

            const existingUser = await User.findOne({ email });

            if (existingUser) {
                return res.status(409).json({ error: "Email already registered" });
            }

            const hashedPassword = await bcrypt.hash(password, 12);
            const user = await User.create({
                email,
                password: hashedPassword
            });

            return res.status(201).json({
                message: "Account created successfully",
                userId: user._id,
                email: user.email
            });
        } catch (error) {
            if (error.code === 11000) {
                return res.status(409).json({ error: "Email already registered" });
            }
            return res.status(500).json({ error: "Registration failed" });
        }
    });

    /**
     * Return the authenticated user's public profile for session restoration.
     * @route GET /auth/me
     * @param {Object} req Express request.
     * @param {Object} res Express response.
     * @returns {Promise}
     */
    router.get("/auth/me", authenticateUser, async (req, res) => {
        try {
            const user = await User.findById(req.user.userId).select("_id email");

            if (!user) {
                return res.status(401).json({ error: "User not found" });
            }

            return res.json({
                user: {
                    id: user._id,
                    email: user.email
                }
            });
        } catch (error) {
            return res.status(500).json({ error: "Authentication check failed" });
        }
    });

    /**
     * Check credentials and issue a signed, HTTP-only session cookie.
     * @route POST /login
     * @param {Object} req Express request.
     * @param {Object} res Express response.
     * @returns {Promise}
     */
    router.post("/login", async (req, res) => {
        try {
            const rawEmail = req.body?.email;
            const password = req.body?.password;
            const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

            if (!email || typeof password !== "string" || !password) {
                return res.status(400).json({ error: "Email and password required" });
            }

            const user = await User.findOne({ email });

            if (!user || !await bcrypt.compare(password, user.password)) {
                return res.status(401).json({ error: "Invalid email or password" });
            }

            const token = jwt.sign(
                { userId: user._id },
                jwtSecret,
                { expiresIn: "7d" }
            );

            res.cookie("token", token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
                maxAge: 7 * 24 * 60 * 60 * 1000
            });

            return res.json({
                message: "Login successful",
                userId: user._id,
                email: user.email
            });
        } catch (error) {
            return res.status(500).json({ error: "Login failed" });
        }
    });

    /**
     * Clear the session cookie and confirm that the user has logged out.
     * @route POST /logout
     * @param {Object} req Express request.
     * @param {Object} res Express response.
     * @returns {Object} Express response.
     */
    router.post("/logout", (req, res) => {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
        });

        return res.json({ message: "Logged out successfully" });
    });

    return router;
}

module.exports = createAuthRouter;
