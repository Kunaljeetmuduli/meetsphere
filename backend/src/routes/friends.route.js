import express from "express";

import { getMyFriends, removeFriend } from "../controllers/friends.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { requireActiveAccount } from "../middleware/account.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { profileIdParamSchema } from "../schemas/common.schema.js";
import { connectionListSchema } from "../schemas/social.schema.js";

const router = express.Router();

router.use(protectRoute, requireActiveAccount);

router.get("/", validateRequest({ query: connectionListSchema }), getMyFriends);
router.delete("/:profileId", validateRequest({ params: profileIdParamSchema }), removeFriend);

export default router;
