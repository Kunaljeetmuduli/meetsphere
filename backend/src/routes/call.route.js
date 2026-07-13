import express from "express";
import { authorizeCall, createCall } from "../controllers/call.controller.js";
import { requireActiveAccount } from "../middleware/account.middleware.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { callIdSchema, createCallSchema } from "../schemas/call.schema.js";

const router = express.Router();
router.use(protectRoute, requireActiveAccount);
router.post("/", validateRequest({ body: createCallSchema }), createCall);
router.get("/:id", validateRequest({ params: callIdSchema }), authorizeCall);
export default router;

