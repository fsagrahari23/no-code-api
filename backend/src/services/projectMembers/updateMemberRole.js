import { query } from "../../config/db.js";

export const updateMemberRole = async (req, res, next) => {
  try {
    const { projectId, userId } = req.params;
    const { role } = req.body;

    await query(
      `
      UPDATE project_members
      SET role = $1
      WHERE project_id = $2
      AND user_id = $3
      `,
      [role, projectId, userId],
    );

    res.json({
      message: "Role updated",
    });
  } catch (err) {
    next(err);
  }
};
