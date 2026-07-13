import express from "express";
import { getProfileByUsername, updateMyProfile } from "../controllers/profile.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { requireActiveAccount } from "../middleware/account.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { updateProfileSchema, usernameParamSchema } from "../schemas/profile.schema.js";

const router = express.Router();
router.get("/:username", validateRequest({ params: usernameParamSchema }), getProfileByUsername);
router.patch(
  "/me",
  protectRoute,
  requireActiveAccount,
  validateRequest({ body: updateProfileSchema }),
  updateMyProfile
);
export default router;
