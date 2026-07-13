import { getSupabaseAdmin } from "../config/supabase.js";
import { getOnboardedProfile } from "../services/profile.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createHttpError } from "../utils/httpError.js";

export const createReport = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const reporterId = req.user.id;
  const { reportedId, reason, details = "" } = req.body;

  if (reporterId === reportedId) {
    throw createHttpError(400, "You cannot report yourself");
  }

  const reportedProfile = await getOnboardedProfile(supabase, reportedId);
  if (!reportedProfile) throw createHttpError(404, "Reported user not found");

  const { data, error } = await supabase
    .from("reports")
    .insert({
      reporter_id: reporterId,
      reported_id: reportedId,
      reason,
      details,
    })
    .select("id, reporter_id, reported_id, reason, details, status, created_at")
    .single();

  if (error) throw error;

  res.status(201).json({ data });
});
