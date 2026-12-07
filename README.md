# Sweety – Blood Glucose Tracker

**Sweety** is a full-stack web application designed to help users record, manage, and monitor their daily blood glucose readings. It provides secure user authentication, glucose reading management, and personalized reports to help users review their glucose history.

## Features

### 1. User Authentication
- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Single active login session per user
- Automatic logout when a session becomes invalid
- Forgot password functionality using Gmail OTP verification
- Password strength validation

### 2. Glucose Reading Management
- Add, view, update, and delete glucose readings
- Record glucose values with dates and time slots
- Validate glucose values between 40 and 600 mg/dL
- Prevent duplicate readings for the same time slot and date
- Prevent future-dated readings
- Maintain user-specific reading history

### 3. Reports and Analytics
- Daily glucose report
- Month-to-date report
- Previous-month report
- Highest glucose reading
- Lowest glucose reading
- Average glucose reading
- Total number of readings
- Daily reading details

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Email Service | Nodemailer, Gmail SMTP |
| API Communication | Axios, REST APIs |
| Routing | React Router |
| Development Tools | Visual Studio Code, Postman, pgAdmin |
| Version Control | Git, GitHub |

## Project Structure

```text
Sweety/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── seed/
│   ├── tests/
│   ├── database.sql
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure the following software is installed:

- Node.js and npm
- PostgreSQL
- Git
- Visual Studio Code (recommended)

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Sweety
```

### 2. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory using `.env.example` as a reference.

Configure the following environment variables:

- PostgreSQL database credentials
- JWT secret
- Gmail email address
- Gmail App Password
- OTP secret

**Important:** Never upload your actual `.env` file or credentials to GitHub.

### 3. Set Up the PostgreSQL Database

1. Open PostgreSQL using pgAdmin.
2. Create a database named `sweety_db`.
3. Open the Query Tool for the newly created database.
4. Execute the SQL script available at `backend/database.sql`.
5. Confirm that the following tables have been created:
   - `users`
   - `readings`
   - `password_reset_otps`

### 4. Insert Demo Data

From the backend directory, execute:

```bash
npm run seed
```

This command creates a demo user and inserts sample glucose readings.

**Demo Account**

| Field | Value |
|---|---|
| Email | demo@sweety.com |
| Password | Demo@123 |

### 5. Start the Backend Server

From the backend directory, run:

```bash
npm start
```

Backend server:

`http://localhost:5000`

### 6. Configure and Start the Frontend

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

Frontend application:

`http://localhost:5173`

Open the frontend URL in your browser to access Sweety.

## Running Tests

To execute the backend test suite, navigate to the backend directory and run:

```bash
npm test
```

## Security Implementation

- Passwords are securely hashed using bcryptjs.
- JWT authentication protects user-specific API endpoints.
- Active login sessions are validated against the PostgreSQL database.
- Previous sessions are invalidated when a new login replaces them.
- Password reset uses time-limited email OTP verification.
- Reset tokens are securely hashed and validated.
- Environment variables and sensitive credentials are excluded from version control.

## Project Objective

The primary objective of Sweety is to provide a simple, secure, and user-friendly platform for managing blood glucose records. The application allows users to maintain their reading history, monitor glucose measurements, and generate reports for different time periods.


## Application Screenshots

### 1. Login Page
![Login Page](screenshots/login.webp)

### 2. Registration Page
![Registration Page](screenshots/register.webp)

### 3. Forgot Password
![Forgot Password](screenshots/forgot-password.webp)

### 4. Dashboard Overview
![Dashboard](screenshots/dashboard-overview.webp)

### 5. Add Reading and Reading History
![Add Reading and History](screenshots/add-reading-and-history.webp)

### 6. Reports Generator
![Reports Generator](screenshots/reports-generator.webp)

### 7. Generated Daily Report
![Daily Report](screenshots/daily-report.webp)


## Author

Developed as a Full-Stack Web Application Project.

**Technologies:** React.js | Node.js | Express.js | PostgreSQL
