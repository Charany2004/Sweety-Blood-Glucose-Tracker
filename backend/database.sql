
-- ==========================================
-- SWEETY - BLOOD GLUCOSE TRACKER
-- PostgreSQL Database Setup
-- ==========================================

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    active_token TEXT
);

-- 2. READINGS TABLE
CREATE TABLE IF NOT EXISTS readings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reading_date DATE NOT NULL,
    time_slot VARCHAR(30) NOT NULL,
    glucose_value INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT glucose_value_range
        CHECK (glucose_value BETWEEN 40 AND 600),

    CONSTRAINT valid_time_slot
        CHECK (time_slot IN (
            'Morning',
            'After breakfast',
            'After lunch',
            'After dinner'
        )),

    CONSTRAINT unique_user_date_slot
        UNIQUE (user_id, reading_date, time_slot)
);

-- 3. PASSWORD RESET OTP TABLE
CREATE TABLE IF NOT EXISTS password_reset_otps (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    otp_hash TEXT NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    attempts INTEGER DEFAULT 0,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reset_token_hash TEXT,
    reset_token_expires_at TIMESTAMP
);
