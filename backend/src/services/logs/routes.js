import express from "express";
import { query } from "../../config/db.js";
import { authenticate, asyncHandler } from "../../middleware/auth.js";

const router = express.Router();

const ensureProjectOwner = async (projectId, userId) => {
  const projectResult = await query(
    "SELECT id FROM projects WHERE id = $1 AND user_id = $2",
    [projectId, userId],
  );
  return projectResult.rows.length > 0;
};

router.get(
  "/project/:projectId/workflows",
  authenticate,
  asyncHandler(async (req, res) => {
    const allowed = await ensureProjectOwner(req.params.projectId, req.userId);
    if (!allowed) {
      return res.status(404).json({ error: "Project not found" });
    }

    const flowsResult = await query(
      `SELECT f.id, f.name,
              COUNT(l.id)::int AS request_count,
              COALESCE(SUM(l.duration), 0)::int AS total_execution_time_ms,
              COALESCE(AVG(l.duration), 0)::numeric(10,2) AS avg_execution_time_ms
       FROM flows f
       LEFT JOIN logs l ON l.flow_id = f.id
       WHERE f.project_id = $1 AND f.user_id = $2
       GROUP BY f.id, f.name
       ORDER BY f.created_at ASC`,
      [req.params.projectId, req.userId],
    );

    res.json(flowsResult.rows);
  }),
);

router.get(
  "/project/:projectId/workflow/:flowId",
  authenticate,
  asyncHandler(async (req, res) => {
    const { deploymentId, limit = 100, skip = 0 } = req.query;

    const allowed = await ensureProjectOwner(req.params.projectId, req.userId);
    if (!allowed) {
      return res.status(404).json({ error: "Project not found" });
    }

    const flowResult = await query(
      "SELECT id, name FROM flows WHERE id = $1 AND project_id = $2 AND user_id = $3",
      [req.params.flowId, req.params.projectId, req.userId],
    );
    if (flowResult.rows.length === 0) {
      return res.status(404).json({ error: "Workflow not found" });
    }

    let queryStr =
      "SELECT * FROM logs WHERE project_id = $1 AND flow_id = $2 AND user_id = $3";
    const params = [req.params.projectId, req.params.flowId, req.userId];
    let idx = 4;

    if (deploymentId) {
      queryStr += ` AND deployment_id = $${idx}`;
      params.push(deploymentId);
      idx++;
    }

    queryStr +=
      " ORDER BY timestamp DESC LIMIT $" + idx + " OFFSET $" + (idx + 1);
    params.push(Number.parseInt(limit), Number.parseInt(skip));

    const logsResult = await query(queryStr, params);
    const statsResult = await query(
      `SELECT
          COUNT(*)::int AS total_requests,
          COALESCE(SUM(duration), 0)::int AS total_execution_time_ms,
          COALESCE(AVG(duration), 0)::numeric(10,2) AS avg_execution_time_ms
       FROM logs
       WHERE project_id = $1 AND flow_id = $2 AND user_id = $3
         ${deploymentId ? "AND deployment_id = $4" : ""}`,
      deploymentId
        ? [req.params.projectId, req.params.flowId, req.userId, deploymentId]
        : [req.params.projectId, req.params.flowId, req.userId],
    );

    res.json({
      flow: flowResult.rows[0],
      logs: logsResult.rows,
      stats: statsResult.rows[0],
      filter: {
        deploymentId: deploymentId || null,
      },
    });
  }),
);

router.get(
  "/deployment/:deploymentId",
  authenticate,
  asyncHandler(async (req, res) => {
    const logResult = await query(
      `SELECT l.*
       FROM logs l
       JOIN projects p ON p.id = l.project_id
       WHERE l.deployment_id = $1 AND p.user_id = $2
       ORDER BY l.timestamp DESC`,
      [req.params.deploymentId, req.userId],
    );

    res.json({
      deploymentId: req.params.deploymentId,
      logs: logResult.rows,
    });
  }),
);

// Get logs for project
router.get(
  "/project/:projectId",
  authenticate,
  asyncHandler(async (req, res) => {
    const { limit = 100, skip = 0, status, method } = req.query;

    const allowed = await ensureProjectOwner(req.params.projectId, req.userId);
    if (!allowed) {
      return res.status(404).json({ error: "Project not found" });
    }

    let queryStr = "SELECT * FROM logs WHERE project_id = $1 AND user_id = $2";
    const params = [req.params.projectId, req.userId];
    let idx = 3;
    if (status) {
      queryStr += ` AND status = $${idx}`;
      params.push(Number.parseInt(status));
      idx++;
    }
    if (method) {
      queryStr += ` AND method = $${idx}`;
      params.push(method);
      idx++;
    }
    queryStr +=
      " ORDER BY timestamp DESC LIMIT $" + idx + " OFFSET $" + (idx + 1);
    params.push(Number.parseInt(limit), Number.parseInt(skip));
    const logsResult = await query(queryStr, params);

    // Build count query with same filters
    let countStr =
      "SELECT COUNT(*) FROM logs WHERE project_id = $1 AND user_id = $2";
    const countParams = [req.params.projectId, req.userId];
    let countIdx = 3;
    if (status) {
      countStr += ` AND status = $${countIdx}`;
      countParams.push(Number.parseInt(status));
      countIdx++;
    }
    if (method) {
      countStr += ` AND method = $${countIdx}`;
      countParams.push(method);
      countIdx++;
    }
    const countResult = await query(countStr, countParams);
    res.json({
      logs: logsResult.rows,
      total: Number(countResult.rows[0].count),
      limit: Number.parseInt(limit),
      skip: Number.parseInt(skip),
    });
  }),
);

// Get log detail
router.get(
  "/:logId",
  authenticate,
  asyncHandler(async (req, res) => {
    const logResult = await query("SELECT * FROM logs WHERE id = $1", [
      req.params.logId,
    ]);
    if (logResult.rows.length === 0) {
      return res.status(404).json({ error: "Log not found" });
    }
    res.json(logResult.rows[0]);
  }),
);

export default router;
