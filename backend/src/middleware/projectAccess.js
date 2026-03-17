export const projectAccess = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const userId = req.userId;

    const { query } = await import("../config/db.js");

    const result = await query(
      `
      SELECT p.id
      FROM projects p
      LEFT JOIN project_members pm
      ON pm.project_id = p.id
      WHERE p.id = $1
      AND (p.user_id = $2 OR pm.user_id = $2)
      `,
      [projectId, userId],
    );

    if (result.rows.length === 0) {
      return res.status(403).json({
        error: "Access denied",
      });
    }

    next();
  } catch (err) {
    next(err);
  }
};
