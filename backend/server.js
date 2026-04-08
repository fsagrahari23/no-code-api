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
import { createServer } from "http";
import { Server } from "socket.io";
import { YSocketIO } from "y-socket.io/dist/server";
import pkg from 'redis';
const { createClient } = pkg;
import * as Y from "yjs";
import {
  getFlowAccess,
  getProjectAccess,
  getUserFromSocketToken,
} from "./src/services/collaboration/access.js";

const app = express();
const httpServer = createServer(app);
const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:5173";
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigin,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

redisClient.on("error", (err) => console.log("Redis Client Error", err));
redisClient.connect().catch(console.error);

const ySocketIO = new YSocketIO(io);

// Add Redis persistence listeners for Yjs
ySocketIO.on("document-loaded", async (doc) => {
  try {
    const key = `yjs:v2:doc:${doc.name}`;
    const base64Str = await redisClient.get(key);
    if (base64Str) {
      const buffer = Buffer.from(base64Str, 'base64');
      Y.applyUpdate(doc, buffer);
    }
  } catch (err) {
    console.error("Failed to load doc from Redis", err);
  }
});

ySocketIO.on("document-update", async (doc, update) => {
  try {
    const key = `yjs:v2:doc:${doc.name}`;
    const state = Y.encodeStateAsUpdate(doc);
    const base64Str = Buffer.from(state).toString('base64');
    await redisClient.set(key, base64Str);
  } catch (err) {
    console.error("Failed to save doc to Redis", err);
  }
});

ySocketIO.initialize();

const projectPresence = new Map();

const serializePresenceUser = (user) => ({
  id: user.id,
  email: user.email,
  username: user.username,
  firstName: user.firstName,
  lastName: user.lastName,
});

const getProjectRoom = (projectId) => `project:${projectId}`;
const getFlowRoomName = (projectId, flowId) => `project:${projectId}:flow:${flowId}`;

const emitProjectPresence = (projectId) => {
  const room = getProjectRoom(projectId);
  const usersMap = projectPresence.get(String(projectId));
  const onlineUsers = usersMap ? Array.from(usersMap.values()) : [];

  io.to(room).emit("project:online-users", {
    projectId: String(projectId),
    onlineUsers,
  });
};

ySocketIO.nsp.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    const projectId = socket.handshake.auth?.projectId;
    const flowId = socket.handshake.auth?.flowId;
    const roomName = socket.nsp.name.replace(/^\/yjs\|/, "");

    const user = await getUserFromSocketToken(token);
    const flow = await getFlowAccess(flowId, user.id);

    if (!flow || String(flow.project_id) !== String(projectId)) {
      return next(new Error("Unauthorized"));
    }

    if (roomName !== getFlowRoomName(projectId, flowId)) {
      return next(new Error("Invalid room"));
    }

    socket.data.user = serializePresenceUser(user);
    socket.data.projectId = String(projectId);
    socket.data.flowId = String(flowId);

    next();
  } catch (error) {
    next(new Error("Unauthorized"));
  }
});

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    const user = await getUserFromSocketToken(token);
    socket.data.user = serializePresenceUser(user);
    next();
  } catch (error) {
    next(new Error("Unauthorized"));
  }
});

io.on("connection", (socket) => {
  socket.emit("socket:ready", {
    user: socket.data.user,
  });

  socket.on("project:join", async ({ projectId }) => {
    try {
      if (!projectId) {
        socket.emit("project:error", {
          message: "Project ID is required",
        });
        return;
      }

      const access = await getProjectAccess(projectId, socket.data.user.id);
      if (!access) {
        socket.emit("project:error", {
          message: "Access denied",
        });
        return;
      }

      const nextProjectId = String(projectId);
      const previousProjectId = socket.data.projectId;

      if (previousProjectId && previousProjectId !== nextProjectId) {
        socket.leave(getProjectRoom(previousProjectId));
        const previousUsers = projectPresence.get(previousProjectId);
        if (previousUsers) {
          previousUsers.delete(socket.id);
          if (previousUsers.size === 0) {
            projectPresence.delete(previousProjectId);
          }
        }
        emitProjectPresence(previousProjectId);
      }

      socket.data.projectId = nextProjectId;
      socket.join(getProjectRoom(nextProjectId));

      const projectUsers =
        projectPresence.get(nextProjectId) || new Map();
      projectUsers.set(socket.id, {
        ...socket.data.user,
        socketId: socket.id,
        joinedAt: new Date().toISOString(),
      });
      projectPresence.set(nextProjectId, projectUsers);

      const onlineUsers = Array.from(projectUsers.values());
      socket.emit("project:joined", {
        projectId: nextProjectId,
        onlineUsers,
      });
      emitProjectPresence(nextProjectId);
    } catch (error) {
      socket.emit("project:error", {
        message: "Failed to join project room",
      });
    }
  });

  // Relay execution state to all other users in the same project room
  socket.on("flow:execution-broadcast", ({ projectId, flowId, executionState, terminalLogs, nodeStatusMap }) => {
    if (!projectId) return;
    const room = getProjectRoom(String(projectId));
    // Broadcast to everyone EXCEPT the sender
    socket.to(room).emit("flow:execution-update", {
      flowId,
      executionState,
      terminalLogs,
      nodeStatusMap,
      fromUser: socket.data.user,
    });
  });

  socket.on("disconnect", () => {
    const projectId = socket.data.projectId;

    if (!projectId) {
      return;
    }

    const projectUsers = projectPresence.get(projectId);
    if (!projectUsers) {
      return;
    }

    projectUsers.delete(socket.id);
    if (projectUsers.size === 0) {
      projectPresence.delete(projectId);
    }

    emitProjectPresence(projectId);
  });
});
// ===============================
// Middleware
// ===============================

app.use(
  cors({
    origin: allowedOrigin,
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

app.get("/", (req, res) => {
  res.status(200).json({
    message: "server is up",
    sucess: true,
  });
});
app.get("/health", (req, res) => {
  res.status(200).json({
    message: "Server is running sucessfully",
    sucess: true,
  });
});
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
  httpServer.listen(PORT, () => {
    console.log(`🚀 API server running at http://localhost:${PORT}`);
  });
});
