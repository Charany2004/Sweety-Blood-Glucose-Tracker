
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authentication token required."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Check whether this token is still active in the database
        const result = await pool.query(
            "SELECT active_token FROM users WHERE id = $1",
            [decoded.id]
        );

        if (
            result.rows.length === 0 ||
            result.rows[0].active_token !== token
        ) {
            return res.status(401).json({
                message: "Your session has expired. Please log in again."
            });
        }

        req.user = decoded;

        next();

    } catch (error) {
        console.error("Authentication error:", error);

        return res.status(401).json({
            message: "Invalid or expired token. Please log in again."
        });
    }
};

module.exports = authMiddleware;
