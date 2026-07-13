import express from "express";

import { createReport } from "../controllers/report.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { requireActiveAccount } from "../middleware/account.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { createReportSchema } from "../schemas/social.schema.js";

const router = express.Router();

router.use(protectRoute, requireActiveAccount);

router.post("/", validateRequest({ body: createReportSchema }), createReport);

export default router;
