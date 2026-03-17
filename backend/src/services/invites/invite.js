import crypto from "crypto";
import { sendProjectInviteEmail } from "../../utils/email.js";
import { query } from "../../config/db.js";

export const inviteUser = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { email, role } = req.body;

    const project = await query(
      "SELECT name, user_id FROM projects WHERE id = $1",
      [projectId],
    );

    if (project.rows.length === 0) {
      return res.status(404).json({ error: "Project not found" });
    }

    if (project.rows[0].user_id !== req.userId) {
      return res.status(403).json({ error: "Only owner can invite" });
    }

    const token = crypto.randomBytes(32).toString("hex");

    await query(
      `
      INSERT INTO project_invites 
      (project_id, email, role, token, expires_at)
      VALUES ($1,$2,$3,$4, NOW() + INTERVAL '2 days')
      `,
      [projectId, email, role || "viewer", token],
    );

    const inviteLink = `${process.env.FRONTEND_URL}/accept-invite/${token}`;

    await sendProjectInviteEmail({
      to: email,
      inviterName: req.user.name || "Someone",
      projectName: project.rows[0].name,
      inviteLink,
    });

    res.json({ message: "Invitation sent successfully" });
  } catch (err) {
    next(err);
  }
};

export const acceptInvite = async (req, res, next) => {
  try {
    const { token } = req.params;

    const invite = await query(
      `
      SELECT * FROM project_invites
      WHERE token = $1 AND status = 'pending'
      `,
      [token],
    );

    if (invite.rows.length === 0) {
      return res.status(400).json({ error: "Invalid or expired invite" });
    }

    const inviteData = invite.rows[0];

    // check expiration
    if (new Date(inviteData.expires_at) < new Date()) {
      return res.status(400).json({ error: "Invite expired" });
    }

    // get current logged-in user
    const userId = req.userId;

    // add to project_members
    await query(
      `
      INSERT INTO project_members (project_id, user_id, role)
      VALUES ($1,$2,$3)
      ON CONFLICT DO NOTHING
      `,
      [inviteData.project_id, userId, inviteData.role],
    );

    // mark invite accepted
    await query(
      `
      UPDATE project_invites
      SET status = 'accepted'
      WHERE id = $1
      `,
      [inviteData.id],
    );

    res.json({
      message: "Invitation accepted",
      projectId: inviteData.project_id,
    });
  } catch (err) {
    next(err);
  }
};
