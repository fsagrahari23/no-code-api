import express from "express";
import { addProjectMember } from "./addProjectMemeber.js";
import { getProjectMembers } from "./getProjectMembers.js";
import { updateMemberRole } from "./updateMemberRole.js";
import { removeProjectMember } from "./removeMember.js";
import { projectAccess } from "../../middleware/projectAccess.js";
import { asyncHandler, authenticate } from "../../middleware/auth.js";
import { query } from "../../config/db.js";

const router = express.Router();

router.use(authenticate);
// router.use(projectAccess);

router.post("/:projectId/members", addProjectMember);
router.get("/:projectId/members", getProjectMembers);
router.patch("/:projectId/members/:userId", updateMemberRole);
router.delete("/:projectId/members/:userId", removeProjectMember);
router.get(
  "/users/search",
  asyncHandler(async (req, res) => {
    try {
      const { q } = req.query;

      if (!q || q.trim().length < 2) {
        return res.json([]);
      }

      const result = await query(
        `
        SELECT id, username, email
        FROM users
        WHERE username ILIKE $1
        LIMIT 10
        `,
        [`${q}%`],
      );

      res.json(result.rows);
    } catch (err) {
      console.error("User search error:", err);
      res.status(500).json({ error: "Failed to search users" });
    }
  }),
);
export default router;
