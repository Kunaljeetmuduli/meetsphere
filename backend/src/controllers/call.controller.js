import { randomUUID } from "crypto";
import { getSupabaseAdmin } from "../config/supabase.js";
import { createVideoCall, generateVideoCallToken, getCallMemberIds } from "../lib/streamVideo.js";
import { directChannelId } from "../lib/stream.js";
import { allProfilesAreActive, getAccountStatuses, getBlockedProfileIds, orderedFriendshipPair } from "../services/profile.service.js";
import { createNotification } from "../services/notification.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createHttpError } from "../utils/httpError.js";

export const createCall = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const currentUserId = req.user.id;
  const partnerId = req.body.partnerId;
  if (currentUserId === partnerId) throw createHttpError(400, "Choose a call partner");
  const pair = orderedFriendshipPair(currentUserId, partnerId);
  const [{ data: friendship, error }, blockedIds, statuses] = await Promise.all([
    supabase.from("friendships").select("id").match(pair).maybeSingle(),
    getBlockedProfileIds(supabase, currentUserId),
    getAccountStatuses(supabase, [currentUserId, partnerId]),
  ]);
  if (error) throw error;
  if (!friendship || blockedIds.has(partnerId) || !allProfilesAreActive(statuses, [currentUserId, partnerId])) {
    throw createHttpError(403, "Only active connections can start a call");
  }

  const callId = randomUUID();
  const channelId = directChannelId(currentUserId, partnerId);
  await createVideoCall({ callId, creatorId: currentUserId, memberIds: [currentUserId, partnerId], channelId });
  const token = generateVideoCallToken({ callId, userId: currentUserId });
  await createNotification(supabase, { recipientId: partnerId, actorId: currentUserId, type: "call_started", payload: { callId, channelId } });
  res.status(201).json({ data: { callId, token } });
});

export const authorizeCall = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const memberIds = await getCallMemberIds(req.params.id);
  if (!memberIds.includes(req.user.id) || memberIds.length !== 2) throw createHttpError(404, "Call not found");

  const partnerId = memberIds.find((id) => id !== req.user.id);
  const pair = orderedFriendshipPair(req.user.id, partnerId);
  const [{ data: friendship, error }, blockedIds, statuses] = await Promise.all([
    supabase.from("friendships").select("id").match(pair).maybeSingle(),
    getBlockedProfileIds(supabase, req.user.id),
    getAccountStatuses(supabase, memberIds),
  ]);
  if (error) throw error;
  if (!friendship || blockedIds.has(partnerId) || !allProfilesAreActive(statuses, memberIds)) {
    throw createHttpError(404, "Call not found");
  }
  res.status(200).json({ data: { callId: req.params.id, token: generateVideoCallToken({ callId: req.params.id, userId: req.user.id }) } });
});
