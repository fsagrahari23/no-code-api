import { query } from "../../config/db.js";

export const addProjectMember = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { userId, role } = req.body;

    // check project ownership
    const project = await query("SELECT user_id FROM projects WHERE id = $1", [
      projectId,
    ]);

    if (project.rows.length === 0) {
      return res.status(404).json({ error: "Project not found" });
    }

    if (project.rows[0].user_id !== req.userId) {
      return res.status(403).json({ error: "Only owner can add members" });
    }

    const existing = await query(
      `
      SELECT 1 FROM project_members
      WHERE project_id = $1 AND user_id = $2
      `,
      [projectId, userId],
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        error: "User already a member",
      });
    }

    await query(
      `
      INSERT INTO project_members (project_id, user_id, role)
      VALUES ($1,$2,$3)
      `,
      [projectId, userId, role || "viewer"],
    );

    res.json({
      message: "Member added successfully (direct add)",
    });
  } catch (err) {
    next(err);
  }
};
