import { getSupabaseAdmin } from "../config/supabase.js";
import { getLanguagesById } from "../services/profile.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { serializeProfile } from "../utils/profileSerializer.js";

export const getRecommendedUsers = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const limit = req.query.limit || 24;
  const { data, error } = await supabase.rpc("discover_profiles", {
    p_current_user: req.user.id,
    p_search: req.query.search || null,
    p_native_language: req.query.nativeLanguage || null,
    p_learning_language: req.query.learningLanguage || null,
    p_proficiency_level: req.query.proficiencyLevel || null,
    p_timezone: req.query.timezone || null,
    p_location: req.query.location || null,
    p_cursor: req.query.cursor || null,
    p_limit: limit,
  });
  if (error) throw error;

  const rows = data || [];
  const hasMore = rows.length > limit;
  const page = rows.slice(0, limit);
  const languagesById = await getLanguagesById(supabase);
  const recommendedUsers = page.map((row) => ({
    ...serializeProfile(row.profile, languagesById),
    matchReason: row.match_reason,
  }));

  res.status(200).json({
    data: recommendedUsers,
    meta: {
      count: recommendedUsers.length,
      hasMore,
      nextCursor: hasMore ? page.at(-1)?.cursor_value || null : null,
    },
  });
});
