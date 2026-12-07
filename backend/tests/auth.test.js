
require("dotenv").config();

const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

const testEmail = `test_${Date.now()}@example.com`;
const testPassword = "TestUser@123";

let authToken;
let testUserId;

describe("Sweety Authentication API", () => {

    test("GET / should return API running message", async () => {
        const response = await request(app).get("/");

        expect(response.statusCode).toBe(200);
        expect(response.body.message).toBe(
            "Sweety API is running successfully!"
        );
    });

    test("POST /api/auth/register should register a user", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test Patient",
                email: testEmail,
                password: testPassword
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.user.email).toBe(testEmail);
        expect(response.body.token).toBeDefined();

        testUserId = response.body.user.id;
    });

    test("Registration should reject duplicate email", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test Patient",
                email: testEmail,
                password: testPassword
            });

        expect(response.statusCode).toBe(409);
        expect(response.body.message).toBe(
            "Email already registered."
        );
    });

    test("POST /api/auth/login should login successfully", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: testEmail,
                password: testPassword
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.message).toBe("Login successful.");

        authToken = response.body.token;
    });

    test("Login should reject incorrect password", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: testEmail,
                password: "WrongPassword123"
            });

        expect(response.statusCode).toBe(401);
    });

    test("Protected readings API should reject missing token", async () => {
        const response = await request(app)
            .get("/api/readings");

        expect(response.statusCode).toBe(401);
    });

    test("Protected readings API should accept valid token", async () => {
        const response = await request(app)
            .get("/api/readings")
            .set("Authorization", `Bearer ${authToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty("readings");
    });

    afterAll(async () => {
        if (testUserId) {
            await pool.query(
                "DELETE FROM users WHERE id = $1",
                [testUserId]
            );
        }

        await pool.end();
    });
});
