import { query } from "../../config/db.js";

export const getProjectMembers = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const result = await query(
      `
      SELECT 
        u.id,
        u.email,
        pm.role,
        pm.created_at
      FROM project_members pm
      JOIN users u ON u.id = pm.user_id
      WHERE pm.project_id = $1
      `,
      [projectId],
    );

    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};
