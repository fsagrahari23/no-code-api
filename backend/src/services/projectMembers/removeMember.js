import { query } from "../../config/db.js";

export const removeProjectMember = async (req, res, next) => {
  try {
    const { projectId, userId } = req.params;

    await query(
      `
      DELETE FROM project_members
      WHERE project_id = $1
      AND user_id = $2
      `,
      [projectId, userId],
    );

    res.json({
      message: "Member removed",
    });
  } catch (err) {
    next(err);
  }
};
