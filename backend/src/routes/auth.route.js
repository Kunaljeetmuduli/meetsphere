import express from "express";
import { deleteAccount, getMe, getUsernameAvailability, onboard } from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { deleteAccountSchema, onboardingSchema, usernameAvailabilityQuerySchema } from "../schemas/auth.schema.js";

const router = express.Router();

router.post("/onboarding", protectRoute, validateRequest({ body: onboardingSchema }), onboard);
router.get(
  "/username-availability",
  protectRoute,
  validateRequest({ query: usernameAvailabilityQuerySchema }),
  getUsernameAvailability
);

router.get("/me", protectRoute, getMe);
router.delete("/account", protectRoute, validateRequest({ body: deleteAccountSchema }), deleteAccount);

export default router;
