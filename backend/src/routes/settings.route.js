import express from "express";
import { getNotificationPreferences, updateNotificationPreferences } from "../controllers/settings.controller.js";
import { requireActiveAccount } from "../middleware/account.middleware.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { notificationPreferencesSchema } from "../schemas/settings.schema.js";

const router = express.Router();
router.use(protectRoute, requireActiveAccount);
router.get("/notifications", getNotificationPreferences);
router.put("/notifications", validateRequest({ body: notificationPreferencesSchema }), updateNotificationPreferences);
export default router;

