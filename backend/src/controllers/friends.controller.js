import { getSupabaseAdmin } from "../config/supabase.js";
import {
  getLanguagesById,
  getProfilesByIds,
  orderedFriendshipPair,
  serializeProfiles,
} from "../services/profile.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createHttpError } from "../utils/httpError.js";
import { createNotification } from "../services/notification.service.js";
import { revokeDirectChannelAccess } from "../lib/stream.js";

export const getMyFriends = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const currentUserId = req.user.id;
  const { cursor, limit } = req.query;
  let friendshipsQuery = supabase
    .from("friendships")
    .select("user_a_id, user_b_id, created_at")
    .or(`user_a_id.eq.${currentUserId},user_b_id.eq.${currentUserId}`)
    .order("created_at", { ascending: false })
    .limit(limit + 1);
  if (cursor) friendshipsQuery = friendshipsQuery.lt("created_at", cursor);

  const { data: friendships, error } = await friendshipsQuery;
  if (error) throw error;

  const hasMore = (friendships || []).length > limit;
  const page = (friendships || []).slice(0, limit);
  const friendIds = new Set(page.map((friendship) => friendship.user_a_id === currentUserId ? friendship.user_b_id : friendship.user_a_id));
  const [profilesById, languagesById] = await Promise.all([
    getProfilesByIds(supabase, [...friendIds]),
    getLanguagesById(supabase),
  ]);

  const friendProfiles = [...friendIds]
    .map((id) => profilesById.get(id))
    .filter((profile) => profile?.account_status === "active" && profile?.is_onboarded);
  const friends = serializeProfiles(friendProfiles, languagesById);

  res.status(200).json({
    data: friends,
    meta: {
      count: friends.length,
      hasMore,
      nextCursor: hasMore ? page.at(-1)?.created_at || null : null,
    },
  });
});

export const removeFriend = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const currentUserId = req.user.id;
  const friendId = req.params.profileId || req.params.id;

  if (currentUserId === friendId) {
    throw createHttpError(400, "You cannot remove yourself as a friend");
  }

  const pair = orderedFriendshipPair(currentUserId, friendId);
  await revokeDirectChannelAccess({ memberIds: [currentUserId, friendId] });
  const { data, error } = await supabase.from("friendships").delete().match(pair).select("id");

  if (error) throw error;

  if (!data || data.length === 0) {
    throw createHttpError(404, "Friendship not found");
  }

  await createNotification(supabase, {
    recipientId: friendId,
    actorId: currentUserId,
    type: "friend_removed",
    payload: {},
  });

  res.status(200).json({ data: { message: "Friend removed" } });
});
