import { deactivateStreamUser, upsertStreamUser } from "../lib/stream.js";
import { getSupabaseAdmin } from "../config/supabase.js";
import { serializeAuthUser } from "../utils/profileSerializer.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createHttpError } from "../utils/httpError.js";
import { getLanguagesById, resolveLanguageId } from "../services/profile.service.js";

const normalizeUsername = (value, fallbackEmail = "") => {
  const fallback = fallbackEmail.split("@")[0] || "user";
  return (value || fallback)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 30);
};

export const getMe = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", req.authUser.id)
    .maybeSingle();

  if (error) throw error;

  const languagesById = await getLanguagesById(supabase);

  const user = serializeAuthUser(req.authUser, profile, languagesById);

  if (profile?.account_status === "suspended") {
    const { data: suspension, error: suspensionError } = await supabase
      .from("moderation_actions")
      .select("reason, created_at")
      .eq("target_id", req.authUser.id)
      .eq("action", "suspend")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (suspensionError) throw suspensionError;
    user.suspensionReason = suspension?.reason || "Your account requires administrator review.";
    user.suspendedAt = suspension?.created_at || profile.suspended_at;
  }

  res.status(200).json({ data: { user } });
});

export const getUsernameAvailability = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const username = normalizeUsername(req.query.username);
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id")
    .ilike("username", username)
    .maybeSingle();

  if (error) throw error;

  res.status(200).json({
    data: {
      username,
      available: !profile || profile.id === req.authUser.id,
    },
  });
});

export const onboard = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const userId = req.authUser.id;
  const {
    fullName,
    username,
    bio,
    nativeLanguage,
    learningLanguage,
    location,
    profilePic,
    timezone,
    learningGoals,
    practicePreferences,
  } = req.body;

  const nativeLanguageId = await resolveLanguageId(supabase, nativeLanguage);
  const learningLanguageId = await resolveLanguageId(supabase, learningLanguage);

  if (!nativeLanguageId || !learningLanguageId) {
    throw createHttpError(400, "Unsupported language selected");
  }

  const { data: existingProfile, error: profileReadError } = await supabase
    .from("profiles")
    .select("username, avatar_path")
    .eq("id", userId)
    .maybeSingle();

  if (profileReadError) throw profileReadError;

  const profilePayload = {
    id: userId,
    username: normalizeUsername(username || existingProfile?.username, req.authUser.email),
    full_name: fullName,
    bio,
    native_language_id: nativeLanguageId,
    learning_language_id: learningLanguageId,
    location,
    avatar_path: profilePic || existingProfile?.avatar_path || req.authUser.user_metadata?.avatar_url || "",
    proficiency_level: req.body.proficiencyLevel || "beginner",
    timezone,
    learning_goals: learningGoals,
    practice_preferences: practicePreferences,
    is_onboarded: true,
  };

  const { data: updatedProfile, error: updateError } = await supabase
    .from("profiles")
    .upsert(profilePayload, { onConflict: "id" })
    .select("*")
    .single();

  if (updateError) {
    if (updateError.code === "23505") {
      throw createHttpError(409, "Username is already taken");
    }

    throw updateError;
  }

  await upsertStreamUser({
    id: updatedProfile.id,
    name: updatedProfile.full_name,
    image: updatedProfile.avatar_path || "",
  });

  const languagesById = await getLanguagesById(supabase);

  res.status(200).json({
    data: { user: serializeAuthUser(req.authUser, updatedProfile, languagesById) },
  });
});

export const deleteAccount = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const userId = req.authUser.id;

  const { error: signOutError } = await supabase.auth.admin.signOut(req.authToken, "global");
  if (signOutError) throw signOutError;
  const { error: deleteError } = await supabase.auth.admin.deleteUser(userId);
  if (deleteError) throw deleteError;

  const cleanupFailures = [];
  try {
    await deactivateStreamUser(userId);
  } catch (error) {
    cleanupFailures.push({ resource: "stream_user", message: error.message });
  }

  try {
    const { data: avatarObjects, error: listError } = await supabase.storage.from("avatars").list(userId, { limit: 100 });
    if (listError) throw listError;
    const avatarPaths = (avatarObjects || []).map((object) => `${userId}/${object.name}`);
    if (avatarPaths.length > 0) {
      const { error: removeError } = await supabase.storage.from("avatars").remove(avatarPaths);
      if (removeError) throw removeError;
    }
  } catch (error) {
    cleanupFailures.push({ resource: "avatar_storage", message: error.message });
  }

  if (cleanupFailures.length > 0) {
    console.warn(JSON.stringify({
      level: "warn",
      event: "account_cleanup_incomplete",
      requestId: req.requestId,
      userId,
      failures: cleanupFailures,
    }));
  }

  res.status(200).json({ data: { deleted: true } });
});
