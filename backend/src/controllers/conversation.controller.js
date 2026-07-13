import { getSupabaseAdmin } from "../config/supabase.js";
import { directChannelId, provisionDirectChannel } from "../lib/stream.js";
import { getBlockedProfileIds, orderedFriendshipPair } from "../services/profile.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createHttpError } from "../utils/httpError.js";

export const provisionConversation = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const currentUserId = req.user.id;
  const partnerId = req.body.partnerId;
  if (currentUserId === partnerId) throw createHttpError(400, "You cannot message yourself");

  const pair = orderedFriendshipPair(currentUserId, partnerId);
  const [{ data: friendship, error: friendshipError }, blockedIds, { data: profiles, error: profileError }] =
    await Promise.all([
      supabase.from("friendships").select("id").match(pair).maybeSingle(),
      getBlockedProfileIds(supabase, currentUserId),
      supabase.from("profiles").select("id, account_status").in("id", [currentUserId, partnerId]),
    ]);

  if (friendshipError) throw friendshipError;
  if (profileError) throw profileError;
  if (!friendship) throw createHttpError(403, "Only connected friends can start a conversation");
  if (blockedIds.has(partnerId)) throw createHttpError(403, "This conversation is unavailable");
  if ((profiles || []).length !== 2 || profiles.some((profile) => profile.account_status !== "active")) {
    throw createHttpError(403, "This conversation is unavailable");
  }

  const channelId = directChannelId(currentUserId, partnerId);
  await provisionDirectChannel({ channelId, memberIds: [currentUserId, partnerId], createdById: currentUserId });

  res.status(200).json({ data: { channelId, partnerId } });
});
