import express from "express";
import {
  cancelPracticeSession,
  completePracticeSession,
  createPracticeSession,
  getMyPracticeNotes,
  listPracticeSessions,
  saveMyPracticeNotes,
  startPracticeSession,
} from "../controllers/practiceSession.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { requireActiveAccount } from "../middleware/account.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import {
  createPracticeSessionSchema,
  practiceSessionIdSchema,
  practiceSessionListSchema,
  practiceSessionNotesSchema,
} from "../schemas/practiceSession.schema.js";

const router = express.Router();
router.use(protectRoute, requireActiveAccount);
router.get("/", validateRequest({ query: practiceSessionListSchema }), listPracticeSessions);
router.post("/", validateRequest({ body: createPracticeSessionSchema }), createPracticeSession);
router.patch("/:id/start", validateRequest({ params: practiceSessionIdSchema }), startPracticeSession);
router.patch("/:id/complete", validateRequest({ params: practiceSessionIdSchema }), completePracticeSession);
router.patch("/:id/cancel", validateRequest({ params: practiceSessionIdSchema }), cancelPracticeSession);
router.get("/:id/notes", validateRequest({ params: practiceSessionIdSchema }), getMyPracticeNotes);
router.put("/:id/notes", validateRequest({ params: practiceSessionIdSchema, body: practiceSessionNotesSchema }), saveMyPracticeNotes);
export default router;
