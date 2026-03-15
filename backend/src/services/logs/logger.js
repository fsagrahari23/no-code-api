import { query } from "../../config/db.js";

export const logRequest = async (data) => {
  try {
    const result = await query(
      `INSERT INTO logs (
        project_id, flow_id, user_id, method, path, status, duration, request_body, response_body, error, deployment_id, request_count, node_id, node_label, timestamp
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) RETURNING *`,
      [
        data.projectId,
        data.flowId,
        data.userId,
        data.method,
        data.path,
        data.status,
        data.duration,
        data.requestBody ? JSON.stringify(data.requestBody) : null,
        data.responseBody ? JSON.stringify(data.responseBody) : null,
        data.error,
        data.deploymentId || null,
        data.requestCount ?? 1,
        data.nodeId || null,
        data.nodeLabel || null,
        data.timestamp || new Date(),
      ],
    );

    await query(
      `INSERT INTO request_logs (
         project_id, flow_id, user_id, method, path, status, duration, api_key_id, deployment_id, timestamp
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        data.projectId,
        data.flowId,
        data.userId,
        data.method,
        data.path,
        data.status,
        data.duration,
        data.apiKeyId || null,
        data.deploymentId || null,
        data.timestamp || new Date(),
      ],
    );

    return result.rows[0];
  } catch (error) {
    console.error("Failed to log request:", error);
  }
};
