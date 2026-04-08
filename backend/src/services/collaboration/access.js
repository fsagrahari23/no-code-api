import jwt from "jsonwebtoken";
import { query } from "../../config/db.js";

export const getUserFromSocketToken = async (token) => {
  if (!token) {
    throw new Error("Missing token");
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const result = await query(
    `SELECT id, email, username, first_name, last_name
     FROM users
     WHERE id = $1`,
    [decoded.userId],
  );

  if (result.rows.length === 0) {
    throw new Error("User not found");
  }

  const user = result.rows[0];

  return {
    id: user.id,
    email: user.email,
    username: user.username,
    firstName: user.first_name,
    lastName: user.last_name,
  };
};

export const getProjectAccess = async (projectId, userId) => {
  const result = await query(
    `
      SELECT DISTINCT p.id
      FROM projects p
      LEFT JOIN project_members pm
        ON pm.project_id = p.id
      WHERE p.id = $1
        AND (p.user_id = $2 OR pm.user_id = $2)
      LIMIT 1
    `,
    [projectId, userId],
  );

  return result.rows[0] || null;
};

export const getFlowAccess = async (flowId, userId) => {
  const result = await query(
    `
      SELECT DISTINCT f.*, p.id AS project_id
      FROM flows f
      JOIN projects p
        ON p.id = f.project_id
      LEFT JOIN project_members pm
        ON pm.project_id = p.id
      WHERE f.id = $1
        AND (p.user_id = $2 OR pm.user_id = $2)
      LIMIT 1
    `,
    [flowId, userId],
  );

  return result.rows[0] || null;
};
