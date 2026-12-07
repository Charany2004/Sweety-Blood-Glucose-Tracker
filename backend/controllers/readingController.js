
const pool = require("../config/db");

const createReading = async (req, res) => {
    const client = await pool.connect();

    try {
        const { reading_date, time_slot, glucose_value } = req.body;

        const userId = req.user.id;

        const allowedSlots = [
            "Morning",
            "After breakfast",
            "After lunch",
            "After dinner"
        ];

        if (
            glucose_value === undefined ||
            glucose_value === null ||
            glucose_value === ""
        ) {
            return res.status(400).json({
                message: "Please enter a glucose value."
            });
        }

        const value = Number(glucose_value);

        if (
            !Number.isInteger(value) ||
            value < 40 ||
            value > 600
        ) {
            return res.status(400).json({
                message: "Value must be between 40 and 600 mg/dl."
            });
        }

        if (!reading_date) {
            return res.status(400).json({
                message: "Please select a date."
            });
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(reading_date)) {
            return res.status(400).json({
                message: "Please enter a valid date."
            });
        }

        const date = new Date(`${reading_date}T00:00:00Z`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== reading_date
        ) {
            return res.status(400).json({
                message: "Please enter a valid date."
            });
        }

        const today = new Date().toISOString().slice(0, 10);

        if (reading_date > today) {
            return res.status(400).json({
                message: "Date cannot be in the future."
            });
        }

        if (!allowedSlots.includes(time_slot)) {
            return res.status(400).json({
                message: "Please select a valid time slot."
            });
        }

        await client.query("BEGIN");

        await client.query(
            "SELECT pg_advisory_xact_lock(hashtext($1))",
            [`${userId}:${reading_date}`]
        );

        const duplicate = await client.query(
            `SELECT id FROM readings
             WHERE user_id = $1
             AND reading_date = $2
             AND time_slot = $3`,
            [userId, reading_date, time_slot]
        );

        if (duplicate.rows.length > 0) {
            await client.query("ROLLBACK");

            return res.status(409).json({
                message: `You already have a ${time_slot} reading for this date.`
            });
        }

        const countResult = await client.query(
            `SELECT COUNT(*) FROM readings
             WHERE user_id = $1 AND reading_date = $2`,
            [userId, reading_date]
        );

        if (Number(countResult.rows[0].count) >= 4) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "You can add only 4 readings per day."
            });
        }

        const result = await client.query(
            `INSERT INTO readings
             (user_id, reading_date, time_slot, glucose_value)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [userId, reading_date, time_slot, value]
        );

        await client.query("COMMIT");

        return res.status(201).json({
            message: "Reading added successfully.",
            reading: result.rows[0]
        });

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("Create reading error:", error);

        return res.status(500).json({
            message: "Internal server error."
        });

    } finally {
        client.release();
    }

};


const getReadings = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT *
             FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, created_at DESC`,
            [userId]
        );

        return res.status(200).json({
            message: "Readings fetched successfully.",
            count: result.rows.length,
            readings: result.rows
        });

    } catch (error) {
        console.error("Get readings error:", error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};


const updateReading = async (req, res) => {
    const client = await pool.connect();

    try {
        const userId = req.user.id;
        const readingId = req.params.id;

        const { reading_date, time_slot, glucose_value } = req.body;

        const allowedSlots = [
            "Morning",
            "After breakfast",
            "After lunch",
            "After dinner"
        ];

        if (!reading_date || !time_slot ||
            glucose_value === undefined ||
            glucose_value === null || glucose_value === "") {
            return res.status(400).json({
                message: "Date, time slot and glucose value are required."
            });
        }

        const value = Number(glucose_value);

        if (!Number.isInteger(value) || value < 40 || value > 600) {
            return res.status(400).json({
                message: "Value must be between 40 and 600 mg/dl."
            });
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(reading_date)) {
            return res.status(400).json({
                message: "Please enter a valid date."
            });
        }

        const date = new Date(`${reading_date}T00:00:00Z`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== reading_date
        ) {
            return res.status(400).json({
                message: "Please enter a valid date."
            });
        }

        const today = new Date().toISOString().slice(0, 10);

        if (reading_date > today) {
            return res.status(400).json({
                message: "Date cannot be in the future."
            });
        }

        if (!allowedSlots.includes(time_slot)) {
            return res.status(400).json({
                message: "Please select a valid time slot."
            });
        }

        await client.query("BEGIN");

        const existing = await client.query(
            `SELECT * FROM readings
             WHERE id = $1 AND user_id = $2
             FOR UPDATE`,
            [readingId, userId]
        );

        if (existing.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                message: "Reading not found."
            });
        }

        const oldReading = existing.rows[0];

        const lockKeys = [...new Set([
            oldReading.reading_date.toISOString
                ? oldReading.reading_date.toISOString().slice(0, 10)
                : String(oldReading.reading_date).slice(0, 10),
            reading_date
        ])].sort();

        for (const lockDate of lockKeys) {
            await client.query(
                "SELECT pg_advisory_xact_lock(hashtext($1))",
                [`${userId}:${lockDate}`]
            );
        }

        const duplicate = await client.query(
            `SELECT id FROM readings
             WHERE user_id = $1
             AND reading_date = $2
             AND time_slot = $3
             AND id <> $4`,
            [userId, reading_date, time_slot, readingId]
        );

        if (duplicate.rows.length > 0) {
            await client.query("ROLLBACK");

            return res.status(409).json({
                message: `You already have a ${time_slot} reading for this date.`
            });
        }

        const countResult = await client.query(
            `SELECT COUNT(*) FROM readings
             WHERE user_id = $1 AND reading_date = $2
             AND id <> $3`,
            [userId, reading_date, readingId]
        );

        if (Number(countResult.rows[0].count) >= 4) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "You can add only 4 readings per day."
            });
        }

        // Update reading
        const result = await client.query(
            `UPDATE readings
             SET reading_date = $1,
                 time_slot = $2,
                 glucose_value = $3
             WHERE id = $4 AND user_id = $5
             RETURNING *`,
            [reading_date, time_slot, value, readingId, userId]
        );

        await client.query("COMMIT");

        return res.status(200).json({
            message: "Reading updated successfully.",
            reading: result.rows[0]
        });

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("Update reading error:", error);

        return res.status(500).json({
            message: "Internal server error."
        });

    } finally {
        client.release();
    }
};


const deleteReading = async (req, res) => {
    try {
        const userId = req.user.id;
        const readingId = req.params.id;

        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [readingId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            message: "Reading deleted successfully.",
            reading: result.rows[0]
        });

    } catch (error) {
        console.error("Delete reading error:", error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};




module.exports = {
    createReading,
    getReadings,
    updateReading,
    deleteReading
};