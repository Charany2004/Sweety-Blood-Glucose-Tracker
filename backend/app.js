
const express = require("express");
const cors = require("cors");

const app = express();

const passwordResetRoutes = require("./routes/passwordResetRoutes");

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));

app.use("/api/readings", require("./routes/readingRoutes"));

app.use("/api/reports", require("./routes/reportRoutes"));

app.use("/api/password", passwordResetRoutes);

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Sweety API is running successfully!"
    });
});

module.exports = app;
