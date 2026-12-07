
const pool = require("../config/db");

const isValidDate = (date) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsed = new Date(`${date}T00:00:00Z`);

    return !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date;
};

const getStatistics = async (userId, startDate, endDate) => {
    const result = await pool.query(
        `SELECT
            COUNT(*) AS total_readings,
            MAX(glucose_value) AS highest,
            MIN(glucose_value) AS lowest,
            ROUND(AVG(glucose_value)::numeric, 1) AS average
         FROM readings
         WHERE user_id = $1
         AND reading_date >= $2
         AND reading_date <= $3`,
        [userId, startDate, endDate]
    );

    const stats = result.rows[0];

    return {
        total_readings: Number(stats.total_readings),
        highest: stats.highest === null ? null : Number(stats.highest),
        lowest: stats.lowest === null ? null : Number(stats.lowest),
        average: stats.average === null ? null : Number(stats.average)
    };
};

const getDailyReport = async (req, res) => {
    try {
        const userId = req.user.id;
        const selectedDate = req.query.date ||
            new Date().toISOString().slice(0, 10);

        if (!isValidDate(selectedDate)) {
            return res.status(400).json({
                message: "Please provide a valid date."
            });
        }

        const statistics = await getStatistics(
            userId,
            selectedDate,
            selectedDate
        );

        const readingsResult = await pool.query(
            `SELECT id, reading_date, time_slot, glucose_value
             FROM readings
             WHERE user_id = $1 AND reading_date = $2
             ORDER BY
                CASE time_slot
                    WHEN 'Morning' THEN 1
                    WHEN 'After breakfast' THEN 2
                    WHEN 'After lunch' THEN 3
                    WHEN 'After dinner' THEN 4
                END`,
            [userId, selectedDate]
        );

        return res.status(200).json({
            message: statistics.total_readings > 0
                ? "Daily report generated successfully."
                : "No readings found for this date.",
            report_type: "Daily",
            date: selectedDate,
            statistics,
            readings: readingsResult.rows
        });

    } catch (error) {
        console.error("Daily report error:", error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

const getMonthToDateReport = async (req, res) => {
    try {
        const userId = req.user.id;
        const selectedDate = req.query.date ||
            new Date().toISOString().slice(0, 10);

        if (!isValidDate(selectedDate)) {
            return res.status(400).json({
                message: "Please provide a valid date."
            });
        }

        const year = selectedDate.slice(0, 4);
        const month = selectedDate.slice(5, 7);

        const startDate = `${year}-${month}-01`;

        const statistics = await getStatistics(
            userId,
            startDate,
            selectedDate
        );

        return res.status(200).json({
            message: statistics.total_readings > 0
                ? "Month-to-date report generated successfully."
                : "No readings found for this period.",
            report_type: "Month-to-date",
            start_date: startDate,
            end_date: selectedDate,
            statistics
        });

    } catch (error) {
        console.error("Month-to-date report error:", error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

const getMonthlyReport = async (req, res) => {
    try {
        const userId = req.user.id;
        const selectedDate = req.query.date ||
            new Date().toISOString().slice(0, 10);

        if (!isValidDate(selectedDate)) {
            return res.status(400).json({
                message: "Please provide a valid date."
            });
        }

        const date = new Date(`${selectedDate}T00:00:00Z`);

        const firstDayPreviousMonth = new Date(
            Date.UTC(
                date.getUTCFullYear(),
                date.getUTCMonth() - 1,
                1
            )
        );

        const lastDayPreviousMonth = new Date(
            Date.UTC(
                date.getUTCFullYear(),
                date.getUTCMonth(),
                0
            )
        );

        const startDate = firstDayPreviousMonth
            .toISOString().slice(0, 10);

        const endDate = lastDayPreviousMonth
            .toISOString().slice(0, 10);

        const statistics = await getStatistics(
            userId,
            startDate,
            endDate
        );

        return res.status(200).json({
            message: statistics.total_readings > 0
                ? "Monthly report generated successfully."
                : "No readings found for this month.",
            report_type: "Monthly",
            start_date: startDate,
            end_date: endDate,
            statistics
        });

    } catch (error) {
        console.error("Monthly report error:", error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = {
    getDailyReport,
    getMonthToDateReport,
    getMonthlyReport
};
