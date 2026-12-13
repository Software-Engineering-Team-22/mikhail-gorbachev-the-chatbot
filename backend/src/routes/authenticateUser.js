const jwt = require("jsonwebtoken");

/**
 * Create middleware that authenticates requests using the HTTP-only token cookie.
 * @param {string} jwtSecret Secret used to verify session tokens.
 * @returns {import("express").RequestHandler}
 */
function createAuthenticateUser(jwtSecret) {
    /**
     * Verify the request token, attach its claims to `req.user`, or send 401.
     * @param {import("express").Request} req
     * @param {import("express").Response} res
     * @param {import("express").NextFunction} next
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
