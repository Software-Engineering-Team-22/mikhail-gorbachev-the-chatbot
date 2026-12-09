const jwt = require("jsonwebtoken");

function createAuthenticateUser(jwtSecret) {
    return (req, res, next) => {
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
