import { getSupabaseAdmin } from "../config/supabase.js";
import {
  getBlockedProfileIds,
  getFriendIds,
  getLanguagesById,
  getActiveOnboardedProfile,
  getProfilesByIds,
} from "../services/profile.service.js";
import { createNotification } from "../services/notification.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createHttpError } from "../utils/httpError.js";
import { serializeProfile } from "../utils/profileSerializer.js";

const serializeFriendRequest = (request, profilesById, languagesById) => ({
  ...request,
  _id: request.id,
  sender: serializeProfile(profilesById.get(request.sender_id), languagesById),
  recipient: serializeProfile(profilesById.get(request.recipient_id), languagesById),
});

const loadFriendRequest = async (supabase, requestId) => {
  const { data, error } = await supabase
    .from("friend_requests")
    .select("*")
    .eq("id", requestId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw createHttpError(404, "Friend request not found");

  return data;
};

export const sendFriendRequest = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const senderId = req.user.id;
  const recipientId = req.body?.recipientId || req.params.id;

  if (senderId === recipientId) {
    throw createHttpError(400, "You cannot send a friend request to yourself");
  }

  const recipient = await getActiveOnboardedProfile(supabase, recipientId);
  if (!recipient) throw createHttpError(404, "Recipient not found");

  const [friendIds, blockedIds] = await Promise.all([
    getFriendIds(supabase, senderId),
    getBlockedProfileIds(supabase, senderId),
  ]);

  if (blockedIds.has(recipientId)) {
    throw createHttpError(403, "You cannot send a friend request to this user");
  }

  if (friendIds.has(recipientId)) {
    throw createHttpError(409, "You are already friends with this user");
  }

  const { data: friendRequest, error } = await supabase
    .from("friend_requests")
    .insert({ sender_id: senderId, recipient_id: recipientId })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      throw createHttpError(409, "A pending friend request already exists");
    }

    throw error;
  }

  await createNotification(supabase, {
    recipientId,
    actorId: senderId,
    type: "friend_request_received",
    payload: { friendRequestId: friendRequest.id },
  });

  res.status(201).json({ data: friendRequest });
});

export const respondToFriendRequest = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const currentUserId = req.user.id;
  const { id: requestId } = req.params;
  const { status } = req.body;
  const friendRequest = await loadFriendRequest(supabase, requestId);

  if (friendRequest.recipient_id !== currentUserId) {
    throw createHttpError(403, "You are not authorized to answer this request");
  }

  if (friendRequest.status !== "pending") {
    throw createHttpError(400, "Friend request has already been handled");
  }

  if (status === "accepted") {
    const sender = await getActiveOnboardedProfile(supabase, friendRequest.sender_id);
    if (!sender) throw createHttpError(409, "This account is no longer available to connect");
  }

  const { error } = await supabase.rpc("respond_to_friend_request", {
    p_request_id: requestId,
    p_recipient_id: currentUserId,
    p_status: status,
  });
  if (error) throw error;

  await createNotification(supabase, {
    recipientId: friendRequest.sender_id,
    actorId: currentUserId,
    type: status === "accepted" ? "friend_request_accepted" : "friend_request_rejected",
    payload: { friendRequestId: requestId },
  });

  res.status(200).json({ data: { message: `Friend request ${status}` } });
});

export const acceptFriendRequest = (req, res, next) => {
  req.body = { status: "accepted" };
  return respondToFriendRequest(req, res, next);
};

export const cancelFriendRequest = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const currentUserId = req.user.id;
  const { id: requestId } = req.params;
  const friendRequest = await loadFriendRequest(supabase, requestId);

  if (friendRequest.sender_id !== currentUserId) {
    throw createHttpError(403, "Only the sender can cancel this request");
  }

  if (friendRequest.status !== "pending") {
    throw createHttpError(400, "Only pending requests can be cancelled");
  }

  const { error } = await supabase
    .from("friend_requests")
    .update({ status: "cancelled" })
    .eq("id", requestId);

  if (error) throw error;

  res.status(200).json({ data: { message: "Friend request cancelled" } });
});

export const getFriendRequests = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const currentUserId = req.user.id;
  const { cursor, limit } = req.query;

  let incomingQuery = supabase
    .from("friend_requests")
    .select("*")
    .eq("recipient_id", currentUserId)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(limit + 1);
  if (cursor) incomingQuery = incomingQuery.lt("created_at", cursor);

  const [{ data: incomingReqsRaw, error: incomingError }, { data: acceptedReqsRaw, error: acceptedError }] =
    await Promise.all([
      incomingQuery,
      supabase
        .from("friend_requests")
        .select("*")
        .eq("sender_id", currentUserId)
        .eq("status", "accepted")
        .order("updated_at", { ascending: false })
        .limit(limit),
    ]);

  if (incomingError) throw incomingError;
  if (acceptedError) throw acceptedError;

  const languagesById = await getLanguagesById(supabase);
  const profileIds = [
    ...(incomingReqsRaw || []).map((request) => request.sender_id),
    ...(incomingReqsRaw || []).map((request) => request.recipient_id),
    ...(acceptedReqsRaw || []).map((request) => request.sender_id),
    ...(acceptedReqsRaw || []).map((request) => request.recipient_id),
  ];
  const profilesById = await getProfilesByIds(supabase, profileIds);

  const hasMore = (incomingReqsRaw || []).length > limit;
  const incomingPage = (incomingReqsRaw || []).slice(0, limit);
  const incomingReqs = incomingPage.map((request) =>
    serializeFriendRequest(request, profilesById, languagesById)
  );

  const acceptedReqs = (acceptedReqsRaw || []).map((request) =>
    serializeFriendRequest(request, profilesById, languagesById)
  );

  res.status(200).json({
    data: { incomingReqs, acceptedReqs },
    meta: {
      count: incomingReqs.length,
      hasMore,
      nextCursor: hasMore ? incomingPage.at(-1)?.created_at || null : null,
    },
  });
});

export const getOutgoingFriendReqs = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const currentUserId = req.user.id;
  const { cursor, limit } = req.query;

  let outgoingQuery = supabase
    .from("friend_requests")
    .select("*")
    .eq("sender_id", currentUserId)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(limit + 1);
  if (cursor) outgoingQuery = outgoingQuery.lt("created_at", cursor);

  const { data: outgoingRequestsRaw, error } = await outgoingQuery;

  if (error) throw error;

  const languagesById = await getLanguagesById(supabase);
  const profilesById = await getProfilesByIds(
    supabase,
    (outgoingRequestsRaw || []).flatMap((request) => [request.sender_id, request.recipient_id])
  );

  const hasMore = (outgoingRequestsRaw || []).length > limit;
  const outgoingPage = (outgoingRequestsRaw || []).slice(0, limit);
  const outgoingRequests = outgoingPage.map((request) =>
    serializeFriendRequest(request, profilesById, languagesById)
  );

  res.status(200).json({
    data: outgoingRequests,
    meta: {
      count: outgoingRequests.length,
      hasMore,
      nextCursor: hasMore ? outgoingPage.at(-1)?.created_at || null : null,
    },
  });
});
