import express from "express";
import { listModerationHistory, listReports, listUsers, restoreUser, reviewReport, suspendUser } from "../controllers/admin.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { requireActiveAccount, requireAdmin } from "../middleware/account.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { adminListSchema, moderationHistoryListSchema, moderationTargetSchema, restoreUserSchema, reviewReportSchema, suspendUserSchema } from "../schemas/admin.schema.js";

const router = express.Router();
router.use(protectRoute, requireActiveAccount, requireAdmin);
router.get("/reports", validateRequest({ query: adminListSchema }), listReports);
router.patch("/reports/:id", validateRequest({ params: moderationTargetSchema, body: reviewReportSchema }), reviewReport);
router.get("/users", validateRequest({ query: adminListSchema }), listUsers);
router.get("/moderation-history", validateRequest({ query: moderationHistoryListSchema }), listModerationHistory);
router.patch("/users/:id/suspend", validateRequest({ params: moderationTargetSchema, body: suspendUserSchema }), suspendUser);
router.patch("/users/:id/restore", validateRequest({ params: moderationTargetSchema, body: restoreUserSchema }), restoreUser);
export default router;
