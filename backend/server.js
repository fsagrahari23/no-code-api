import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";

import authRoutes from "./src/services/auth/routes.js";
import projectRoutes from "./src/services/projects/routes.js";
import projectMembersRoutes from "./src/services/projectMembers/routes.js";
import flowRoutes from "./src/services/flows/routes.js";
import apiGatewayRoutes from "./src/services/gateway/routes.js";
import logsRoutes from "./src/services/logs/routes.js";
import adminRoutes from "./src/services/admin/routes.js";
import docsRoute from "./src/services/openapi/openapi.js";
import inviteRoute from "./src/services/invites/routes.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { sql } from "./src/config/db.js";

const app = express();

// ===============================
// Middleware
// ===============================

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// ===============================
// Database Initialization
// ===============================

async function initDb() {
  try {
    const result = await sql`SELECT NOW() as current_time`;
    console.log("✅ NeonDB connected successfully at", result[0].current_time);

    // Keep schema backward-compatible
    await sql`ALTER TABLE logs ADD COLUMN IF NOT EXISTS deployment_id VARCHAR(64)`;
    await sql`ALTER TABLE logs ADD COLUMN IF NOT EXISTS request_count INTEGER DEFAULT 1`;
    await sql`ALTER TABLE logs ADD COLUMN IF NOT EXISTS node_id VARCHAR(255)`;
    await sql`ALTER TABLE logs ADD COLUMN IF NOT EXISTS node_label VARCHAR(255)`;

    await sql`
      ALTER TABLE request_logs 
      ADD COLUMN IF NOT EXISTS api_key_id INTEGER REFERENCES api_keys(id) ON DELETE SET NULL
    `;

    await sql`
      ALTER TABLE request_logs 
      ADD COLUMN IF NOT EXISTS deployment_id VARCHAR(64)
    `;

    await sql`
      ALTER TABLE rate_limit_configs 
      ADD COLUMN IF NOT EXISTS requests_per_minute INTEGER DEFAULT 60
    `;

    console.log("✅ Schema compatibility checks applied");
  } catch (err) {
    console.warn("⚠️ NeonDB connection failed:", err.message);
  }
}

// ===============================
// Internal API Routes
// ===============================

app.use("/api/auth", authRoutes);

app.use("/api/projects", projectRoutes);

// 🔹 Project sharing routes
app.use("/api/projects", projectMembersRoutes);
// 🔹 Project invite routes
app.use("/api/projects", inviteRoute);

app.use("/api/flows", flowRoutes);
app.use("/api/logs", logsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", docsRoute);

// ===============================
// Health Check
// ===============================

app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
  });
});

// ===============================
// Public API Gateway Routes
// MUST BE LAST
// ===============================

app.use("/:username/:projectSlug/*path", apiGatewayRoutes);
app.use("/:username/:projectSlug", apiGatewayRoutes);

// ===============================
// Error Handler
// ===============================

app.use(errorHandler);

// ===============================
// Start Server
// ===============================

const PORT = process.env.PORT || 5000;

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 API server running at http://localhost:${PORT}`);
  });
});
