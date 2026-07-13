import { getSupabaseAdmin } from "../config/supabase.js";
import { getLanguagesById, resolveLanguageId } from "../services/profile.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createHttpError } from "../utils/httpError.js";
import { serializeProfile } from "../utils/profileSerializer.js";

export const getProfileByUsername = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .ilike("username", req.params.username)
    .eq("is_onboarded", true)
    .eq("account_status", "active")
    .maybeSingle();

  if (error) throw error;
  if (!profile) throw createHttpError(404, "Profile not found");

  const languagesById = await getLanguagesById(supabase);
  res.status(200).json({ data: serializeProfile(profile, languagesById) });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const [nativeLanguageId, learningLanguageId] = await Promise.all([
    resolveLanguageId(supabase, req.body.nativeLanguage),
    resolveLanguageId(supabase, req.body.learningLanguage),
  ]);
  if (!nativeLanguageId || !learningLanguageId) throw createHttpError(400, "Unsupported language selected");

  const { data: existingProfile, error: existingProfileError } = await supabase
    .from("profiles")
    .select("avatar_path")
    .eq("id", req.user.id)
    .single();
  if (existingProfileError) throw existingProfileError;

  const { data: profile, error } = await supabase
    .from("profiles")
    .update({
      full_name: req.body.fullName,
      username: req.body.username.toLowerCase(),
      bio: req.body.bio,
      location: req.body.location,
      avatar_path: req.body.profilePic || "",
      native_language_id: nativeLanguageId,
      learning_language_id: learningLanguageId,
      proficiency_level: req.body.proficiencyLevel,
      timezone: req.body.timezone,
      learning_goals: req.body.learningGoals,
      practice_preferences: req.body.practicePreferences,
    })
    .eq("id", req.user.id)
    .select("*")
    .single();

  if (error?.code === "23505") throw createHttpError(409, "Username is already taken");
  if (error) throw error;

  const oldAvatarUrl = existingProfile.avatar_path || "";
  if (oldAvatarUrl && oldAvatarUrl !== profile.avatar_path) {
    const marker = "/storage/v1/object/public/avatars/";
    const markerIndex = oldAvatarUrl.indexOf(marker);
    const oldPath = markerIndex >= 0 ? decodeURIComponent(oldAvatarUrl.slice(markerIndex + marker.length)) : "";
    if (oldPath.startsWith(`${req.user.id}/`)) {
      const { error: removeError } = await supabase.storage.from("avatars").remove([oldPath]);
      if (removeError) console.warn(JSON.stringify({ level: "warn", event: "avatar_cleanup_failed", requestId: req.requestId, userId: req.user.id }));
    }
  }

  const languagesById = await getLanguagesById(supabase);
  res.status(200).json({ data: serializeProfile(profile, languagesById) });
});
