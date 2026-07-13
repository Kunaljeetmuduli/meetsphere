import express from "express";

import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../controllers/notification.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { requireActiveAccount } from "../middleware/account.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { idParamSchema } from "../schemas/common.schema.js";
import { notificationListSchema } from "../schemas/social.schema.js";

const router = express.Router();

router.use(protectRoute, requireActiveAccount);

router.get("/", validateRequest({ query: notificationListSchema }), getNotifications);
router.patch("/read-all", markAllNotificationsRead);
router.patch("/:id/read", validateRequest({ params: idParamSchema }), markNotificationRead);

export default router;
