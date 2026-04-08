import express from "express";
import { query } from "../../config/db.js";
import { authenticate, asyncHandler } from "../../middleware/auth.js";
import { publishEvent } from "../../queue/eventBus.js";
import crypto from "crypto";
import { executeUserFlow } from "../flowExecutor.js";
import { logRequest } from "../logs/logger.js";
import { getFlowAccess, getProjectAccess } from "../collaboration/access.js";

const router = express.Router();

const executionStore = new Map();

const parseFlowJson = (value) =>
  typeof value === "string" ? JSON.parse(value) : value;

const getExecutionSummary = (execution) => ({
  executionId: execution.executionId,
  flowId: execution.flowId,
  deploymentId: execution.deploymentId,
  status: execution.status,
  startedAt: execution.startedAt,
  finishedAt: execution.finishedAt,
  error: execution.error,
  response: execution.response,
  currentNodeId: execution.currentNodeId,
  completedNodeIds: execution.completedNodeIds,
  steps: execution.steps,
});

// List flows for project
router.get(
  "/project/:projectId",
  authenticate,
  asyncHandler(async (req, res) => {
    const projectResult = await query(
      `
        SELECT DISTINCT p.id
        FROM projects p
        LEFT JOIN project_members pm
          ON pm.project_id = p.id
        WHERE p.id = $1
          AND (p.user_id = $2 OR pm.user_id = $2)
      `,
      [req.params.projectId, req.userId],
    );

    if (projectResult.rows.length === 0) {
      return res.status(404).json({ error: "Project not found" });
    }

    const flowsResult = await query(
      "SELECT * FROM flows WHERE project_id = $1 ORDER BY created_at DESC",
      [req.params.projectId],
    );
    res.json(flowsResult.rows);
  }),
);

// Create flow
router.post(
  "/project/:projectId",
  authenticate,
  asyncHandler(async (req, res) => {
    const { name, description } = req.body;

    const projectResult = await getProjectAccess(req.params.projectId, req.userId);

    if (!projectResult) {
      return res.status(404).json({ error: "Project not found" });
    }

    const flowResult = await query(
      `INSERT INTO flows (project_id, user_id, name, description, nodes, edges) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        req.params.projectId,
        req.userId,
        name,
        description || null,
        JSON.stringify([]),
        JSON.stringify([]),
      ],
    );

    res.status(201).json(flowResult.rows[0]);
  }),
);

// Get flow
router.get(
  "/:flowId",
  authenticate,
  asyncHandler(async (req, res) => {
    const flow = await getFlowAccess(req.params.flowId, req.userId);

    if (!flow) {
      return res.status(404).json({ error: "Flow not found" });
    }

    res.json(flow);
  }),
);

// Update flow
router.patch(
  "/:flowId",
  authenticate,
  asyncHandler(async (req, res) => {
    const { name, description, nodes, edges } = req.body;

    const access = await getFlowAccess(req.params.flowId, req.userId);

    if (!access) {
      return res.status(404).json({ error: "Flow not found" });
    }

    const flowResult = await query(
      `UPDATE flows 
       SET name = COALESCE($1, name), 
           description = COALESCE($2, description),
           nodes = COALESCE($3, nodes),
           edges = COALESCE($4, edges),
           version = version + 1
       WHERE id = $5
       RETURNING *`,
      [
        name || null,
        description || null,
        nodes ? JSON.stringify(nodes) : null,
        edges ? JSON.stringify(edges) : null,
        req.params.flowId,
      ],
    );

    if (flowResult.rows.length === 0) {
      return res.status(404).json({ error: "Flow not found" });
    }

    const flow = flowResult.rows[0];

    // Publish event for potential deployment
    await publishEvent("FLOW_UPDATED", {
      flowId: flow.id,
      projectId: flow.project_id,
      version: flow.version,
    });

    res.json(flow);
  }),
);

// Deploy flow
router.post(
  "/:flowId/deploy",
  authenticate,
  asyncHandler(async (req, res) => {
    const access = await getFlowAccess(req.params.flowId, req.userId);

    if (!access) {
      return res.status(404).json({ error: "Flow not found" });
    }

    const flowResult = await query(
      `UPDATE flows 
       SET deployed = true, deployed_at = CURRENT_TIMESTAMP 
       WHERE id = $1
       RETURNING *`,
      [req.params.flowId],
    );

    if (flowResult.rows.length === 0) {
      return res.status(404).json({ error: "Flow not found" });
    }

    const flow = flowResult.rows[0];

    // Publish deployment event
    await publishEvent("FLOW_DEPLOYED", {
      flowId: flow.id,
      projectId: flow.project_id,
      version: flow.version,
    });

    res.json({ message: "Flow deployed", flow });
  }),
);

router.post(
  "/:flowId/execute-log",
  authenticate,
  asyncHandler(async (req, res) => {
    const access = await getFlowAccess(req.params.flowId, req.userId);

    if (!access) {
      return res.status(404).json({ error: "Flow not found" });
    }

    const flowResult = await query(
      `SELECT f.*, p.mongo_uri, p.id AS project_id
       FROM flows f
       JOIN projects p ON p.id = f.project_id
       WHERE f.id = $1`,
      [req.params.flowId],
    );

    const flow = flowResult.rows[0];
    const deploymentId = crypto.randomUUID();
    const executionId = crypto.randomUUID();

    const execution = {
      executionId,
      userId: req.userId,
      flowId: Number(req.params.flowId),
      deploymentId,
      status: "running",
      startedAt: new Date().toISOString(),
      finishedAt: null,
      error: null,
      response: null,
      currentNodeId: null,
      completedNodeIds: [],
      steps: [],
    };

    executionStore.set(executionId, execution);

    const requestContext = {
      method: req.body?.method || "GET",
      path: req.body?.path || "/",
      headers: req.body?.headers || {},
      body: req.body?.body || {},
      params: req.body?.params || {},
      query: req.body?.query || {},
    };

    executeUserFlow(
      {
        id: flow.project_id,
        mongo_uri: flow.mongo_uri,
        flow: {
          id: flow.id,
          nodes: parseFlowJson(flow.nodes),
          edges: parseFlowJson(flow.edges),
        },
      },
      requestContext,
      {
        onNodeEvent: (event) => {
          const target = executionStore.get(executionId);
          if (!target || target.status !== "running") return;

          const step = {
            ...event,
            requestCount: 1,
          };

          target.steps.push(step);

          if (event.type === "node_started") {
            target.currentNodeId = event.nodeId;
          }
          if (event.type === "node_completed") {
            target.completedNodeIds = [
              ...new Set([...target.completedNodeIds, event.nodeId]),
            ];
          }
          if (event.type === "node_failed") {
            target.error = event.error || "Node execution failed";
          }
        },
      },
    )
      .then(async (result) => {
        const target = executionStore.get(executionId);
        if (!target) return;

        target.status = result.status >= 400 ? "failed" : "completed";
        target.response = result;
        target.finishedAt = new Date().toISOString();
        target.currentNodeId = null;
        if (result.status >= 400 && !target.error) {
          target.error =
            result.body?.error || result.body?.message || "Execution failed";
        }

        await logRequest({
          projectId: flow.project_id,
          flowId: flow.id,
          userId: req.userId,
          deploymentId,
          method: requestContext.method,
          path: requestContext.path,
          status: result.status || 200,
          duration:
            new Date(target.finishedAt).getTime() -
            new Date(target.startedAt).getTime(),
          requestCount: 1,
          requestBody: requestContext.body,
          responseBody: result.body,
          error: target.error,
        });
      })
      .catch((err) => {
        const target = executionStore.get(executionId);
        if (!target) return;

        target.status = "failed";
        target.error = err.message;
        target.finishedAt = new Date().toISOString();
        target.currentNodeId = null;
      });

    res.status(202).json({
      executionId,
      deploymentId,
      status: execution.status,
      pollEveryMs: 100,
    });
  }),
);

router.get(
  "/executions/:executionId",
  authenticate,
  asyncHandler(async (req, res) => {
    const execution = executionStore.get(req.params.executionId);

    if (!execution) {
      return res.status(404).json({ error: "Execution not found" });
    }

    if (execution.userId !== req.userId) {
      return res.status(403).json({ error: "Unauthorized execution access" });
    }

    res.json(getExecutionSummary(execution));
  }),
);

// Delete flow
router.delete(
  "/:flowId",
  authenticate,
  asyncHandler(async (req, res) => {
    const result = await query(
      "DELETE FROM flows WHERE id = $1 AND user_id = $2 RETURNING id",
      [req.params.flowId, req.userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Flow not found" });
    }

    res.json({ message: "Flow deleted" });
  }),
);

export default router;
