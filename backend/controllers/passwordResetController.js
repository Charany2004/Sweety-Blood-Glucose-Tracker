
const pool = require("../config/db");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { sendOTPEmail } = require("../config/mailer");

// Generate HMAC hash for OTP
const hashOTP = (otp) => {
    return crypto
        .createHmac("sha256", process.env.OTP_SECRET)
        .update(String(otp))
        .digest("hex");
};

// Compare hashes safely
const safeCompare = (first, second) => {
    const a = Buffer.from(first, "hex");
    const b = Buffer.from(second, "hex");

    return a.length === b.length &&
        a.length > 0 &&
        crypto.timingSafeEqual(a, b);
};

const sendPasswordResetOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email address is required."
            });
        }

        if (!process.env.OTP_SECRET) {
            throw new Error("OTP_SECRET is not configured.");
        }

        const normalizedEmail = email.trim().toLowerCase();

        const result = await pool.query(
            "SELECT id, email FROM users WHERE email = $1",
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(200).json({
                message: "If an account exists, an OTP will be sent to the registered email."
            });
        }

        const user = result.rows[0];

        const otp = crypto.randomInt(100000, 1000000).toString();
        const otpHash = hashOTP(otp);

        await pool.query(
            "DELETE FROM password_reset_otps WHERE user_id = $1",
            [user.id]
        );

        await pool.query(
            `INSERT INTO password_reset_otps
             (user_id, otp_hash, expires_at, attempts, verified)
             VALUES ($1, $2, NOW() + INTERVAL '5 minutes', 0, FALSE)`,
            [user.id, otpHash]
        );

        try {
            await sendOTPEmail(user.email, otp);
        } catch (emailError) {
            console.error("OTP email error:", emailError);

            await pool.query(
                "DELETE FROM password_reset_otps WHERE user_id = $1",
                [user.id]
            );

            return res.status(500).json({
                message: "Unable to send OTP email. Please try again."
            });
        }

        return res.status(200).json({
            message: "OTP sent successfully to your registered email."
        });

    } catch (error) {
        console.error("Send OTP error:", error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};


const verifyPasswordResetOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: "Email and OTP are required."
            });
        }

        if (!/^\d{6}$/.test(String(otp))) {
            return res.status(400).json({
                message: "Please enter a valid 6-digit OTP."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const result = await pool.query(
            `SELECT pr.*
             FROM password_reset_otps pr
             JOIN users u ON u.id = pr.user_id
             WHERE u.email = $1
             ORDER BY pr.created_at DESC
             LIMIT 1`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                message: "Invalid or expired OTP."
            });
        }

        const record = result.rows[0];

        if (record.verified) {
            return res.status(400).json({
                message: "OTP has already been used."
            });
        }

        if (new Date(record.expires_at) <= new Date()) {
            await pool.query(
                "DELETE FROM password_reset_otps WHERE id = $1",
                [record.id]
            );

            return res.status(400).json({
                message: "OTP has expired. Please request a new OTP."
            });
        }

        if (record.attempts >= 5) {
            await pool.query(
                "DELETE FROM password_reset_otps WHERE id = $1",
                [record.id]
            );

            return res.status(429).json({
                message: "Too many incorrect attempts. Please request a new OTP."
            });
        }

        const submittedHash = hashOTP(otp);

        if (!safeCompare(record.otp_hash, submittedHash)) {
            await pool.query(
                `UPDATE password_reset_otps
                 SET attempts = attempts + 1
                 WHERE id = $1`,
                [record.id]
            );

            return res.status(400).json({
                message: "Incorrect OTP. Please try again."
            });
        }

        const resetToken = crypto.randomBytes(32).toString("hex");

        const resetTokenHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        await pool.query(
            `UPDATE password_reset_otps
             SET verified = TRUE,
                 reset_token_hash = $1,
                 reset_token_expires_at = NOW() + INTERVAL '10 minutes'
             WHERE id = $2`,
            [resetTokenHash, record.id]
        );

        return res.status(200).json({
            message: "OTP verified successfully.",
            resetToken
        });

    } catch (error) {
        console.error("Verify OTP error:", error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};


const resetPassword = async (req, res) => {
    const client = await pool.connect();

    try {
        const { email, newPassword, resetToken } = req.body;

        if (!email || !newPassword || !resetToken) {
            return res.status(400).json({
                message: "Email, new password and reset token are required."
            });
        }

        const passwordRegex =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

        if (!passwordRegex.test(newPassword)) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const resetTokenHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        await client.query("BEGIN");

        const result = await client.query(
            `SELECT pr.id, pr.user_id, pr.reset_token_hash
             FROM password_reset_otps pr
             JOIN users u ON u.id = pr.user_id
             WHERE u.email = $1
             AND pr.verified = TRUE
             AND pr.reset_token_expires_at > NOW()
             ORDER BY pr.created_at DESC
             LIMIT 1
             FOR UPDATE OF pr`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "Reset session expired. Please verify your OTP again."
            });
        }

        const record = result.rows[0];

        if (
            !record.reset_token_hash ||
            !safeCompare(record.reset_token_hash, resetTokenHash)
        ) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "Invalid reset token."
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await client.query(
            `UPDATE users
             SET password = $1,
                 active_token = NULL
             WHERE id = $2`,
            [hashedPassword, record.user_id]
        );

        await client.query(
            "DELETE FROM password_reset_otps WHERE id = $1",
            [record.id]
        );

        await client.query("COMMIT");

        return res.status(200).json({
            message: "Password reset successful. Please log in with your new password."
        });

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("Reset password error:", error);

        return res.status(500).json({
            message: "Internal server error."
        });

    } finally {
        client.release();
    }
};


module.exports = {
    sendPasswordResetOTP,
    verifyPasswordResetOTP,
    resetPassword
};
