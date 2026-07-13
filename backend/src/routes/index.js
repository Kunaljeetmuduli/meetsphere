import express from "express";

import authRoutes from "./auth.route.js";
import blockRoutes from "./block.route.js";
import discoverRoutes from "./discover.route.js";
import friendRequestRoutes from "./friendRequest.route.js";
import friendsRoutes from "./friends.route.js";
import notificationRoutes from "./notification.route.js";
import reportRoutes from "./report.route.js";
import streamRoutes from "./stream.route.js";
import profileRoutes from "./profile.route.js";
import conversationRoutes from "./conversation.route.js";
import practiceSessionRoutes from "./practiceSession.route.js";
import adminRoutes from "./admin.route.js";
import settingsRoutes from "./settings.route.js";
import callRoutes from "./call.route.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/blocks", blockRoutes);
router.use("/calls", callRoutes);
router.use("/conversations", conversationRoutes);
router.use("/discover", discoverRoutes);
router.use("/friend-requests", friendRequestRoutes);
router.use("/friends", friendsRoutes);
router.use("/notifications", notificationRoutes);
router.use("/profiles", profileRoutes);
router.use("/practice-sessions", practiceSessionRoutes);
router.use("/reports", reportRoutes);
router.use("/stream", streamRoutes);
router.use("/settings", settingsRoutes);

export default router;
