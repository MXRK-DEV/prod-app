require("dotenv").config();
const express = require("express");
const mysql2 = require("mysql2/promise");
const cors = require("cors");
const os = require("os");
const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());
//  Database connection pool
const db = mysql2.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: parseInt(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
//  Health check endpoint — ALB uses this to verify instance is healthy
app.get("/health", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.status(200).json({
      status: "healthy",
      db: "connected",
      instance: os.hostname(),
      region: process.env.APP_REGION || "us-east-1",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res
      .status(500)
      .json({ status: "unhealthy", db: "disconnected", error: err.message });
  }
});
//  Root API
app.get("/api", (req, res) => {
  res.json({ message: "Production API Running", instance: os.hostname() });
});
//  Get all users from RDS
app.get("/api/users", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM users ORDER BY created_at DESC",
    );
    res.json({ users: rows, count: rows.length, instance: os.hostname() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
//  Create a user
app.post("/api/users", async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name || !email)
      return res.status(400).json({ error: "name and email required" });
    const [result] = await db.query(
      "INSERT INTO users (name, email) VALUES (?, ?)",
      [name, email],
    );
    res.status(201).json({ id: result.insertId, name, email });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});
