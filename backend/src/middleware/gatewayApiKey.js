import { query } from "../config/db.js";

const DEFAULT_REQUESTS_PER_MINUTE = 60;

export const gatewayApiKeyMiddleware = async (req, res, next) => {
  try {
    const apiKey = req.headers["x-api-key"];

    if (!apiKey) {
      return res.status(401).json({
        error: "API key required",
        message: "Provide x-api-key header",
      });
    }

    const { username, projectSlug } = req.params;

    const keyResult = await query(
      `SELECT ak.id AS api_key_id, ak.user_id, ak.project_id, ak.active,
              p.slug AS project_slug, u.username
       FROM api_keys ak
       JOIN projects p ON p.id = ak.project_id
       JOIN users u ON u.id = ak.user_id
       WHERE ak.key = $1 AND ak.active = true`,
      [apiKey],
    );

    if (keyResult.rows.length === 0) {
      return res.status(401).json({ error: "Invalid API key" });
    }

    const keyRow = keyResult.rows[0];

    if (keyRow.username !== username || keyRow.project_slug !== projectSlug) {
      return res.status(403).json({
        error: "API key scope mismatch",
        message: "This API key is not allowed for the requested project",
      });
    }

    const rateConfigResult = await query(
      `SELECT requests_per_minute
       FROM rate_limit_configs
       WHERE project_id = $1 OR user_id = $2
       ORDER BY CASE WHEN project_id = $1 THEN 0 ELSE 1 END
       LIMIT 1`,
      [keyRow.project_id, keyRow.user_id],
    );

    const requestsPerMinute =
      rateConfigResult.rows[0]?.requests_per_minute ||
      DEFAULT_REQUESTS_PER_MINUTE;

    const usageResult = await query(
      `SELECT COUNT(*)::int AS request_count
       FROM request_logs
       WHERE project_id = $1
         AND user_id = $2
         AND timestamp >= NOW() - INTERVAL '1 minute'`,
      [keyRow.project_id, keyRow.user_id],
    );

    const requestsThisMinute = usageResult.rows[0]?.request_count || 0;

    if (requestsThisMinute >= requestsPerMinute) {
      return res.status(429).json({
        error: "Rate limit exceeded",
        message: "Too many requests in the last minute",
        usage: {
          requestsThisMinute,
          requestsPerMinute,
        },
      });
    }

    req.userId = keyRow.user_id;
    req.projectId = keyRow.project_id;
    req.apiKeyId = keyRow.api_key_id;
    req.gatewayUsage = {
      requestsThisMinute,
      requestsPerMinute,
    };

    next();
  } catch (err) {
    next(err);
  }
};
