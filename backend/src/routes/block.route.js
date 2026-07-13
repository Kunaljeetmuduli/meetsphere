import express from "express";

import { blockUser, getBlockedUsers, unblockUser } from "../controllers/block.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { requireActiveAccount } from "../middleware/account.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { profileIdParamSchema } from "../schemas/common.schema.js";
import { blockUserSchema } from "../schemas/social.schema.js";

const router = express.Router();

router.use(protectRoute, requireActiveAccount);

router.get("/", getBlockedUsers);
router.post("/", validateRequest({ body: blockUserSchema }), blockUser);
router.delete("/:profileId", validateRequest({ params: profileIdParamSchema }), unblockUser);

export default router;
