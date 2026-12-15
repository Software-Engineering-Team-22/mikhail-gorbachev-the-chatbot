/**
 * @module backend/src/routes/authenticateUser
 * @description JWT authentication middleware factory.
 */
const jwt = require("jsonwebtoken");

/**
 * Create middleware that authenticates requests using the HTTP-only token cookie.
 * @param {string} jwtSecret Secret used to verify session tokens.
 * @returns {Function} Express request handler middleware.
 */
function createAuthenticateUser(jwtSecret) {
    /**
     * Verify the request token, attach its claims to `req.user`, or send 401.
     * @param {Object} req Express request.
     * @param {Object} res Express response.
     * @param {Function} next Express next middleware function.
     * @returns {void}
     */
    return function authenticateUser(req, res, next) {
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({ error: "Not authenticated" });
        }

        try {
            req.user = jwt.verify(token, jwtSecret);
            return next();
        } catch {
            return res.status(401).json({ error: "Invalid or expired token" });
        }
    };
}

module.exports = createAuthenticateUser;
