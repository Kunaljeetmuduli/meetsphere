const preferenceByType = {
  friend_request_received: "connection_requests",
  friend_request_accepted: "connection_updates",
  friend_request_rejected: "connection_updates",
  friend_removed: "connection_updates",
  practice_session_created: "practice_sessions",
  practice_session_started: "practice_sessions",
  call_started: "calls",
};

export const shouldDeliverNotification = (type, preferences) => {
  const preference = preferenceByType[type];
  return !preference || preferences?.[preference] !== false;
};

export const createNotification = async (
  supabase,
  { recipientId, actorId = null, type, payload = {} }
) => {
  const preference = preferenceByType[type];

  if (preference) {
    const { data: preferences, error: preferenceError } = await supabase
      .from("notification_preferences")
      .select(preference)
      .eq("user_id", recipientId)
      .maybeSingle();

    if (preferenceError) throw preferenceError;
    if (!shouldDeliverNotification(type, preferences)) return { delivered: false };
  }

  const { data, error } = await supabase
    .from("notifications")
    .insert({ recipient_id: recipientId, actor_id: actorId, type, payload })
    .select("id")
    .single();

  if (error) throw error;
  return { delivered: true, id: data.id };
};
