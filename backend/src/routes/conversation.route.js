import express from "express";
import { provisionConversation } from "../controllers/conversation.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { requireActiveAccount } from "../middleware/account.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { provisionConversationSchema } from "../schemas/conversation.schema.js";

const router = express.Router();
router.use(protectRoute, requireActiveAccount);
router.post("/", validateRequest({ body: provisionConversationSchema }), provisionConversation);
export default router;
