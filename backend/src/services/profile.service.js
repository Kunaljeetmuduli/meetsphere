import { serializeProfile } from "../utils/profileSerializer.js";

export const PROFILE_SELECT =
  "id, username, full_name, bio, location, avatar_path, native_language_id, learning_language_id, proficiency_level, timezone, learning_goals, practice_preferences, account_status, suspended_at, is_onboarded, created_at, updated_at";

export const normalizeLookup = (value = "") => String(value || "").trim().toLowerCase();

export const getLanguages = async (supabase) => {
  const { data, error } = await supabase.from("languages").select("id, code, name");

  if (error) throw error;

  return data || [];
};

export const getLanguagesById = async (supabase) => {
  const languages = await getLanguages(supabase);
  return new Map(languages.map((language) => [language.id, language]));
};

export const resolveLanguageId = async (supabase, value) => {
  if (!value) return null;

  const normalized = normalizeLookup(value);
  const languages = await getLanguages(supabase);
  const match = languages.find(
    (language) =>
      normalizeLookup(language.code) === normalized || normalizeLookup(language.name) === normalized
  );

  return match?.id || null;
};

export const getProfilesByIds = async (supabase, ids) => {
  const uniqueIds = [...new Set(ids.filter(Boolean))];
  if (uniqueIds.length === 0) return new Map();

  const { data, error } = await supabase.from("profiles").select(PROFILE_SELECT).in("id", uniqueIds);

  if (error) throw error;

  return new Map((data || []).map((profile) => [profile.id, profile]));
};

export const getOnboardedProfile = async (supabase, profileId) => {
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_SELECT)
    .eq("id", profileId)
    .eq("is_onboarded", true)
    .maybeSingle();

  if (error) throw error;

  return data;
};

export const getActiveOnboardedProfile = async (supabase, profileId) => {
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_SELECT)
    .eq("id", profileId)
    .eq("is_onboarded", true)
    .eq("account_status", "active")
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const getAccountStatuses = async (supabase, profileIds) => {
  const uniqueIds = [...new Set(profileIds.filter(Boolean))];
  if (uniqueIds.length === 0) return new Map();

  const { data, error } = await supabase
    .from("profiles")
    .select("id, account_status, is_onboarded")
    .in("id", uniqueIds);

  if (error) throw error;
  return new Map((data || []).map((profile) => [profile.id, profile]));
};

export const allProfilesAreActive = (statuses, profileIds) =>
  profileIds.every((profileId) => {
    const profile = statuses.get(profileId);
    return profile?.account_status === "active" && profile?.is_onboarded === true;
  });

export const getFriendIds = async (supabase, userId) => {
  const { data, error } = await supabase
    .from("friendships")
    .select("user_a_id, user_b_id")
    .or(`user_a_id.eq.${userId},user_b_id.eq.${userId}`);

  if (error) throw error;

  return new Set(
    (data || []).map((friendship) =>
      friendship.user_a_id === userId ? friendship.user_b_id : friendship.user_a_id
    )
  );
};

export const getBlockedProfileIds = async (supabase, userId) => {
  const { data, error } = await supabase
    .from("user_blocks")
    .select("blocker_id, blocked_id")
    .or(`blocker_id.eq.${userId},blocked_id.eq.${userId}`);

  if (error) throw error;

  return new Set((data || []).flatMap((block) => [block.blocker_id, block.blocked_id]));
};

export const orderedFriendshipPair = (userA, userB) => {
  const [user_a_id, user_b_id] = [userA, userB].sort();
  return { user_a_id, user_b_id };
};

export const serializeProfiles = (profiles, languagesById) =>
  profiles.map((profile) => serializeProfile(profile, languagesById)).filter(Boolean);

export const cancelPendingRequestsBetween = async (supabase, userA, userB) => {
  const { data, error } = await supabase
    .from("friend_requests")
    .select("id")
    .eq("status", "pending")
    .or(
      `and(sender_id.eq.${userA},recipient_id.eq.${userB}),and(sender_id.eq.${userB},recipient_id.eq.${userA})`
    );

  if (error) throw error;

  const ids = (data || []).map((request) => request.id);
  if (ids.length === 0) return;

  const { error: updateError } = await supabase
    .from("friend_requests")
    .update({ status: "cancelled" })
    .in("id", ids);

  if (updateError) throw updateError;
};
