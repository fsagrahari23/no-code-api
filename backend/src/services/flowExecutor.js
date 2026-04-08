// services/flowExecutor.js
import { MongoClient } from "mongodb";
import crypto from "crypto";
import { executeFlow } from "./runtime/executor.js";
import dotenv from "dotenv";

dotenv.config();

const ENCRYPTION_KEY = Buffer.from(process.env.ENCRYPTION_KEY, "hex");
const ALGORITHM = "aes-256-gcm";

const decryptMongoUri = (encrypted) => {
  try {
    if (!encrypted) throw new Error("No encrypted URI provided");
    // Handle both string (JSON) and object forms
    const data =
      typeof encrypted === "string" ? JSON.parse(encrypted) : encrypted;
    const decipher = crypto.createDecipheriv(
      ALGORITHM,
      ENCRYPTION_KEY,
      Buffer.from(data.iv, "hex"),
    );
    decipher.setAuthTag(Buffer.from(data.authTag, "hex"));

    const decrypted = Buffer.concat([
      decipher.update(data.content, "hex"),
      decipher.final(),
    ]);

    return decrypted.toString("utf8");
  } catch (err) {
    throw new Error("Failed to decrypt database credentials");
  }
};

const connectionCache = new Map();

const getMongoClient = async (projectId, encryptedUri) => {
  if (!encryptedUri) throw new Error("No database credentials provided");
  const uriStr = typeof encryptedUri === 'string' ? encryptedUri : JSON.stringify(encryptedUri);
  
  if (connectionCache.has(projectId)) {
    const cached = connectionCache.get(projectId);
    if (cached.uriStr === uriStr) {
      return cached.client;
    }
    // If URI changed, close the old client in the background
    cached.client.close().catch(err => console.error("[FlowExecutor] Error closing old Mongo client:", err));
    connectionCache.delete(projectId);
  }

  const mongoUri = decryptMongoUri(encryptedUri);
  const client = new MongoClient(mongoUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 30000,
  });

  await client.connect();
  connectionCache.set(projectId, { uriStr, client });
  return client;
};

const MONGO_NODE_TYPES = [
  "mongodb",
  "mongoFind",
  "mongoInsert",
  "mongoUpdate",
  "mongoDelete",
  "dbNode",
];

const flowNeedsMongo = (flow) => {
  if (!flow || !flow.nodes) return false;
  try {
    const nodes =
      typeof flow.nodes === "string" ? JSON.parse(flow.nodes) : flow.nodes;
    if (!Array.isArray(nodes)) return false;
    return nodes.some((n) =>
      MONGO_NODE_TYPES.includes(n.data?.nodeType || n.type),
    );
  } catch (err) {
    console.error("[FlowExecutor] Error parsing flow nodes:", err);
    return false;
  }
};

export const executeUserFlow = async (
  project,
  requestContext,
  options = {},
) => {
  let client = null;

  console.log(`[FlowExecutor] Starting execution for project: ${project.id}`);
  console.log(
    `[FlowExecutor] Request: ${requestContext.method} ${requestContext.path}`,
  );
  console.log(
    `[FlowExecutor] Flow nodes count:`,
    project.flow?.nodes?.length || 0,
  );
  console.log(`[FlowExecutor] Needs MongoDB:`, flowNeedsMongo(project.flow));

  try {
    // Only connect to MongoDB if the flow actually uses MongoDB nodes
    if (flowNeedsMongo(project.flow)) {
      client = await getMongoClient(project.id, project.mongo_uri);
    }

    const result = await executeFlow(
      project.flow,
      requestContext,
      client,
      options,
    );
    return result;
  } catch (error) {
    console.error("[Flow Executor] Execution failed:", {
      projectId: project.id,
      error: error.message,
    });
    return {
      status: 500,
      headers: { "Content-Type": "application/json" },
      body: { error: "Flow execution failed", message: error.message },
    };
  }
};
