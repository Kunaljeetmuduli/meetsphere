import express from "express";

import { getRecommendedUsers } from "../controllers/discover.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { requireActiveAccount } from "../middleware/account.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { discoverQuerySchema } from "../schemas/social.schema.js";

const router = express.Router();

router.use(protectRoute, requireActiveAccount);

router.get("/", validateRequest({ query: discoverQuerySchema }), getRecommendedUsers);

export default router;
