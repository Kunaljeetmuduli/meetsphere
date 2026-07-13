import { getSupabaseAdmin } from "../config/supabase.js";
import { getLanguagesById, getProfilesByIds } from "../services/profile.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createHttpError } from "../utils/httpError.js";
import { serializeProfile } from "../utils/profileSerializer.js";

const serializeNotification = (notification, profilesById, languagesById) => ({
  ...notification,
  _id: notification.id,
  actor: serializeProfile(profilesById.get(notification.actor_id), languagesById),
  readAt: notification.read_at,
  createdAt: notification.created_at,
});

export const getNotifications = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const currentUserId = req.user.id;

  const { cursor, limit } = req.query;
  let notificationsQuery = supabase
      .from("notifications")
      .select("*")
      .eq("recipient_id", currentUserId)
      .order("created_at", { ascending: false })
      .limit(limit + 1);
  if (cursor) notificationsQuery = notificationsQuery.lt("created_at", cursor);
  const [{ data: notificationsRaw, error }, { count, error: countError }] = await Promise.all([
    notificationsQuery,
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("recipient_id", currentUserId)
      .is("read_at", null),
  ]);

  if (error) throw error;
  if (countError) throw countError;

  const languagesById = await getLanguagesById(supabase);
  const hasMore = (notificationsRaw || []).length > limit;
  const page = (notificationsRaw || []).slice(0, limit);
  const profilesById = await getProfilesByIds(
    supabase,
    page.map((notification) => notification.actor_id)
  );

  const notifications = page.map((notification) =>
    serializeNotification(notification, profilesById, languagesById)
  );

  res.status(200).json({ data: { notifications, unreadCount: count || 0 }, meta: { nextCursor: hasMore ? page.at(-1)?.created_at : null } });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const currentUserId = req.user.id;
  const { id: notificationId } = req.params;

  const { data, error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", notificationId)
    .eq("recipient_id", currentUserId)
    .select("id")
    .maybeSingle();

  if (error) throw error;
  if (!data) throw createHttpError(404, "Notification not found");

  res.status(200).json({ data: { message: "Notification marked as read" } });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const currentUserId = req.user.id;

  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("recipient_id", currentUserId)
    .is("read_at", null);

  if (error) throw error;

  res.status(200).json({ data: { message: "Notifications marked as read" } });
});
