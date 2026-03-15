import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import authRoutes from "./src/services/auth/routes.js";
import projectRoutes from "./src/services/projects/routes.js";
import flowRoutes from "./src/services/flows/routes.js";
import apiGatewayRoutes from "./src/services/gateway/routes.js";
import logsRoutes from "./src/services/logs/routes.js";
import adminRoutes from "./src/services/admin/routes.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { sql } from "./src/config/db.js";
import docsRoute from "./src/services/openapi/openapi.js";
const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// NeonDB Connection Test (optional - non-blocking)

async function initDb() {
  try {
    const result = await sql`SELECT NOW() as current_time`;
    console.log("✅ NeonDB connected successfully at", result[0].current_time);

    // Keep schema backward-compatible without requiring a full reset.
    await sql`ALTER TABLE logs ADD COLUMN IF NOT EXISTS deployment_id VARCHAR(64)`;
    await sql`ALTER TABLE logs ADD COLUMN IF NOT EXISTS request_count INTEGER DEFAULT 1`;
    await sql`ALTER TABLE logs ADD COLUMN IF NOT EXISTS node_id VARCHAR(255)`;
    await sql`ALTER TABLE logs ADD COLUMN IF NOT EXISTS node_label VARCHAR(255)`;
    await sql`ALTER TABLE request_logs ADD COLUMN IF NOT EXISTS api_key_id INTEGER REFERENCES api_keys(id) ON DELETE SET NULL`;
    await sql`ALTER TABLE request_logs ADD COLUMN IF NOT EXISTS deployment_id VARCHAR(64)`;
    await sql`ALTER TABLE rate_limit_configs ADD COLUMN IF NOT EXISTS requests_per_minute INTEGER DEFAULT 60`;
    console.log("✅ Schema compatibility checks applied");
  } catch (err) {
    console.warn("⚠️  NeonDB connection failed (optional):", err.message);
    // Continue running with MongoDB - NeonDB is optional
  }
}

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/flows", flowRoutes);
app.use("/api/logs", logsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", docsRoute);

// API Gateway (public endpoints) - capture remaining path with wildcard
app.use("/:username/:projectSlug/*path", apiGatewayRoutes);
app.use("/:username/:projectSlug", apiGatewayRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`API server is running on http://localhost:${PORT}`);
  });
});
