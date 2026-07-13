import express from "express";

import {
  cancelFriendRequest,
  getFriendRequests,
  getOutgoingFriendReqs,
  respondToFriendRequest,
  sendFriendRequest,
} from "../controllers/friendRequest.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { requireActiveAccount } from "../middleware/account.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { idParamSchema } from "../schemas/common.schema.js";
import { connectionListSchema, friendRequestDecisionSchema, sendFriendRequestSchema } from "../schemas/social.schema.js";

const router = express.Router();

router.use(protectRoute, requireActiveAccount);

router.get("/", validateRequest({ query: connectionListSchema }), getFriendRequests);
router.get("/outgoing", validateRequest({ query: connectionListSchema }), getOutgoingFriendReqs);
router.post("/", validateRequest({ body: sendFriendRequestSchema }), sendFriendRequest);
router.patch(
  "/:id",
  validateRequest({ params: idParamSchema, body: friendRequestDecisionSchema }),
  respondToFriendRequest
);
router.delete("/:id", validateRequest({ params: idParamSchema }), cancelFriendRequest);

export default router;
