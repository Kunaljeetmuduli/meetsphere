import { getSupabaseAdmin } from "../config/supabase.js";
import {
  allProfilesAreActive,
  getBlockedProfileIds,
  getAccountStatuses,
  getLanguagesById,
  getProfilesByIds,
  orderedFriendshipPair,
  resolveLanguageId,
} from "../services/profile.service.js";
import { createNotification } from "../services/notification.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createHttpError } from "../utils/httpError.js";
import { serializeProfile } from "../utils/profileSerializer.js";
import { directChannelId } from "../lib/stream.js";

const assertParticipant = (session, userId) => {
  if (!session || (session.host_id !== userId && session.partner_id !== userId)) {
    throw createHttpError(404, "Practice session not found");
  }
};

const serializeSessions = async (supabase, sessions, currentUserId) => {
  const [profilesById, languagesById] = await Promise.all([
    getProfilesByIds(supabase, sessions.flatMap((session) => [session.host_id, session.partner_id])),
    getLanguagesById(supabase),
  ]);

  return sessions.map((session) => {
    const partnerId = session.host_id === currentUserId ? session.partner_id : session.host_id;
    return {
      id: session.id,
      _id: session.id,
      partner: serializeProfile(profilesById.get(partnerId), languagesById),
      hostId: session.host_id,
      language: languagesById.get(session.language_id)?.name?.toLowerCase() || "",
      streamChannelId: session.stream_channel_id,
      topic: session.topic,
      prompt: session.prompt,
      durationMinutes: session.duration_minutes,
      status: session.status,
      plannedFor: session.planned_for,
      startedAt: session.started_at,
      endedAt: session.ended_at,
      createdAt: session.created_at,
      updatedAt: session.updated_at,
    };
  });
};

const getSession = async (supabase, sessionId) => {
  const { data, error } = await supabase.from("practice_sessions").select("*").eq("id", sessionId).maybeSingle();
  if (error) throw error;
  return data;
};

export const listPracticeSessions = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const { cursor, limit, status } = req.query;
  let query = supabase
    .from("practice_sessions")
    .select("*")
    .or(`host_id.eq.${req.user.id},partner_id.eq.${req.user.id}`)
    .order("created_at", { ascending: false })
    .limit(limit + 1);
  if (cursor) query = query.lt("created_at", cursor);
  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error) throw error;
  const hasMore = (data || []).length > limit;
  const page = (data || []).slice(0, limit);
  const sessions = await serializeSessions(supabase, page, req.user.id);
  res.status(200).json({ data: sessions, meta: { nextCursor: hasMore ? page.at(-1)?.created_at : null } });
});

export const createPracticeSession = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const userId = req.user.id;
  const { partnerId, language, topic, prompt, durationMinutes } = req.body;
  if (userId === partnerId) throw createHttpError(400, "Choose a practice partner");

  const pair = orderedFriendshipPair(userId, partnerId);
  const [{ data: friendship, error: friendshipError }, blockedIds, languageId, statuses] = await Promise.all([
    supabase.from("friendships").select("id").match(pair).maybeSingle(),
    getBlockedProfileIds(supabase, userId),
    resolveLanguageId(supabase, language),
    getAccountStatuses(supabase, [userId, partnerId]),
  ]);
  if (friendshipError) throw friendshipError;
  if (!friendship || blockedIds.has(partnerId)) throw createHttpError(403, "Only active connections can practice together");
  if (!allProfilesAreActive(statuses, [userId, partnerId])) throw createHttpError(403, "This practice partner is unavailable");
  if (!languageId) throw createHttpError(400, "Unsupported language selected");

  const streamChannelId = directChannelId(userId, partnerId);
  const { data: session, error } = await supabase
    .from("practice_sessions")
    .insert({ host_id: userId, partner_id: partnerId, language_id: languageId, stream_channel_id: streamChannelId, topic, prompt, duration_minutes: durationMinutes })
    .select("*")
    .single();
  if (error) throw error;

  await createNotification(supabase, {
    recipientId: partnerId,
    actorId: userId,
    type: "practice_session_created",
    payload: { sessionId: session.id, topic },
  });

  const [serialized] = await serializeSessions(supabase, [session], userId);
  res.status(201).json({ data: serialized });
});

const transitionSession = (nextStatus, allowedStatuses, timestampField, notificationType) =>
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const session = await getSession(supabase, req.params.id);
    assertParticipant(session, req.user.id);
    if (!allowedStatuses.includes(session.status)) throw createHttpError(409, `Session cannot be marked ${nextStatus}`);

    if (nextStatus === "active") {
      const participantIds = [session.host_id, session.partner_id];
      const [statuses, blockedIds] = await Promise.all([
        getAccountStatuses(supabase, participantIds),
        getBlockedProfileIds(supabase, req.user.id),
      ]);
      const otherId = session.host_id === req.user.id ? session.partner_id : session.host_id;
      if (!allProfilesAreActive(statuses, participantIds) || blockedIds.has(otherId)) {
        throw createHttpError(403, "This practice session is no longer available");
      }
    }

    const update = { status: nextStatus };
    if (timestampField) update[timestampField] = new Date().toISOString();
    const { data, error } = await supabase.from("practice_sessions").update(update).eq("id", session.id).eq("status", session.status).select("*").single();
    if (error) throw error;

    if (notificationType) {
      const recipientId = session.host_id === req.user.id ? session.partner_id : session.host_id;
      await createNotification(supabase, { recipientId, actorId: req.user.id, type: notificationType, payload: { sessionId: session.id, topic: session.topic } });
    }

    const [serialized] = await serializeSessions(supabase, [data], req.user.id);
    res.status(200).json({ data: serialized });
  });

export const startPracticeSession = transitionSession("active", ["planned"], "started_at", "practice_session_started");
export const completePracticeSession = transitionSession("completed", ["active"], "ended_at");
export const cancelPracticeSession = transitionSession("cancelled", ["planned"], null);

export const getMyPracticeNotes = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const session = await getSession(supabase, req.params.id);
  assertParticipant(session, req.user.id);
  const { data, error } = await supabase.from("practice_session_notes").select("*").eq("session_id", session.id).eq("author_id", req.user.id).maybeSingle();
  if (error) throw error;
  res.status(200).json({ data: data ? { vocabulary: data.vocabulary, reflection: data.reflection, rating: data.rating } : null });
});

export const saveMyPracticeNotes = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const session = await getSession(supabase, req.params.id);
  assertParticipant(session, req.user.id);
  const { data, error } = await supabase
    .from("practice_session_notes")
    .upsert({ session_id: session.id, author_id: req.user.id, vocabulary: req.body.vocabulary, reflection: req.body.reflection, rating: req.body.rating ?? null }, { onConflict: "session_id,author_id" })
    .select("vocabulary, reflection, rating")
    .single();
  if (error) throw error;
  res.status(200).json({ data });
});
