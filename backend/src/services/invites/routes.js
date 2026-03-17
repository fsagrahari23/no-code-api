import express from "express";
import { acceptInvite, inviteUser } from "./invite.js";
const router = express.Router();

router.post("/:projectId/invite", inviteUser);
router.get("/invites/accept/:token", acceptInvite);

export default router;
