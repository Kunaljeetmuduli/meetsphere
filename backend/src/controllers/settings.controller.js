import { getSupabaseAdmin } from "../config/supabase.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const defaults = {
  connectionRequests: true,
  connectionUpdates: true,
  practiceSessions: true,
  calls: true,
};

const serialize = (row) => row ? ({
  connectionRequests: row.connection_requests,
  connectionUpdates: row.connection_updates,
  practiceSessions: row.practice_sessions,
  calls: row.calls,
}) : defaults;

export const getNotificationPreferences = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.from("notification_preferences").select("*").eq("user_id", req.user.id).maybeSingle();
  if (error) throw error;
  res.status(200).json({ data: serialize(data) });
});

export const updateNotificationPreferences = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.from("notification_preferences").upsert({
    user_id: req.user.id,
    connection_requests: req.body.connectionRequests,
    connection_updates: req.body.connectionUpdates,
    practice_sessions: req.body.practiceSessions,
    calls: req.body.calls,
  }, { onConflict: "user_id" }).select("*").single();
  if (error) throw error;
  res.status(200).json({ data: serialize(data) });
});

