
const pool = require("../config/db");
const bcrypt = require("bcryptjs");

const seedDatabase = async () => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const name = "Demo Patient";
        const email = "demo@sweety.com";
        const password = "Demo@123";

        const hashedPassword = await bcrypt.hash(password, 10);

        const userResult = await client.query(
            `INSERT INTO users (name, email, password)
             VALUES ($1, $2, $3)
             ON CONFLICT (email)
             DO UPDATE SET
                name = EXCLUDED.name,
                password = EXCLUDED.password
             RETURNING id`,
            [name, email, hashedPassword]
        );

        const userId = userResult.rows[0].id;

        const today = new Date().toISOString().slice(0, 10);

        await client.query(
            `DELETE FROM readings
             WHERE user_id = $1 AND reading_date = $2`,
            [userId, today]
        );

        const readings = [
            ["Morning", 100],
            ["After breakfast", 140],
            ["After lunch", 160],
            ["After dinner", 130]
        ];

        for (const [slot, value] of readings) {
            await client.query(
                `INSERT INTO readings
                 (user_id, reading_date, time_slot, glucose_value)
                 VALUES ($1, $2, $3, $4)`,
                [userId, today, slot, value]
            );
        }

        await client.query("COMMIT");

        console.log("Demo user created successfully!");
        console.log("Demo readings inserted successfully!");
        console.log("Demo login credentials created successfully.");

    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Seed error:", error);

        process.exitCode = 1;

    } finally {
        client.release();
        await pool.end();
    }
};

seedDatabase();
