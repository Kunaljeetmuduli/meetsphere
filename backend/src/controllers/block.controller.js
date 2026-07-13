import { getSupabaseAdmin } from "../config/supabase.js";
import { getOnboardedProfile } from "../services/profile.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createHttpError } from "../utils/httpError.js";
import { getLanguagesById, getProfilesByIds } from "../services/profile.service.js";
import { serializeProfile } from "../utils/profileSerializer.js";
import { revokeDirectChannelAccess } from "../lib/stream.js";

export const getBlockedUsers = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const { data: blocks, error } = await supabase.from("user_blocks").select("blocked_id, created_at").eq("blocker_id", req.user.id).order("created_at", { ascending: false });
  if (error) throw error;
  const [profilesById, languagesById] = await Promise.all([
    getProfilesByIds(supabase, (blocks || []).map((block) => block.blocked_id)),
    getLanguagesById(supabase),
  ]);
  res.status(200).json({ data: (blocks || []).map((block) => serializeProfile(profilesById.get(block.blocked_id), languagesById)).filter(Boolean) });
});

export const blockUser = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const blockerId = req.user.id;
  const { blockedId } = req.body;

  if (blockerId === blockedId) {
    throw createHttpError(400, "You cannot block yourself");
  }

  const blockedProfile = await getOnboardedProfile(supabase, blockedId);
  if (!blockedProfile) throw createHttpError(404, "User not found");

  await revokeDirectChannelAccess({ memberIds: [blockerId, blockedId] });

  const { error } = await supabase.rpc("block_profile", {
    p_blocker_id: blockerId,
    p_blocked_id: blockedId,
  });
  if (error) throw error;

  res.status(201).json({ data: { message: "User blocked" } });
});

export const unblockUser = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const blockerId = req.user.id;
  const blockedId = req.params.profileId || req.params.id;

  const { data, error } = await supabase
    .from("user_blocks")
    .delete()
    .eq("blocker_id", blockerId)
    .eq("blocked_id", blockedId)
    .select("id");

  if (error) throw error;

  if (!data || data.length === 0) {
    throw createHttpError(404, "Block not found");
  }

  res.status(200).json({ data: { message: "User unblocked" } });
});
