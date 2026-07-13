import { axiosInstance } from "./axios";
import { supabase } from "./supabase/client";

const toError = (error, fallbackMessage) => {
  const normalizedError = new Error(error?.message || fallbackMessage);
  normalizedError.response = {
    data: {
      message: error?.message || fallbackMessage,
    },
  };
  return normalizedError;
};

const unwrapData = (response) => response.data?.data ?? response.data;

export const signup = async (signupData) => {
  const { email, password, fullName } = signupData;
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
      },
    },
  });

  if (error) throw toError(error, "Unable to create account.");

  return { success: true, user: data.user, session: data.session };
};

export const login = async (loginData) => {
  const { email, password } = loginData;
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) throw toError(error, "Unable to sign in.");

  return { success: true, user: data.user, session: data.session };
};

export const signInWithGoogle = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/` },
  });

  if (error) throw toError(error, "Unable to continue with Google.");
  return data;
};

export const requestPasswordReset = async (email) => {
  const { data, error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: `${window.location.origin}/reset-password`,
  });

  if (error) throw toError(error, "Unable to send a password reset email.");
  return data;
};

export const updatePassword = async (password) => {
  const { data, error } = await supabase.auth.updateUser({ password });
  if (error) throw toError(error, "Unable to update your password.");
  return data;
};

export const logout = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) throw toError(error, "Unable to sign out.");

  return { success: true };
};

export const getAuthUser = async () => {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) return null;

    const res = await axiosInstance.get("/auth/me");
    return unwrapData(res);
  } catch (error) {
    if (error?.response?.status === 401) {
      sessionStorage.setItem("meetsphere-auth-notice", "session-expired");
      await supabase.auth.signOut({ scope: "local" });
      return null;
    }

    throw error;
  }
};

export const getUsernameAvailability = async (username) => {
  const response = await axiosInstance.get("/auth/username-availability", { params: { username } });
  return unwrapData(response);
};

export const completeOnboarding = async (userData) => {
  const response = await axiosInstance.post("/auth/onboarding", userData);
  return unwrapData(response);
};

export const uploadAvatar = async (userId, file) => {
  const allowedTypes = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
  if (!allowedTypes.has(file.type)) throw toError(new Error("Use a PNG, JPG, WebP, or GIF image."), "Unsupported image type.");
  if (file.size > 5 * 1024 * 1024) throw toError(new Error("Avatar images must be smaller than 5 MB."), "Image is too large.");

  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${userId}/avatar-${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from("avatars").upload(path, file, {
    cacheControl: "3600",
    contentType: file.type,
    upsert: false,
  });
  if (error) throw toError(error, "Unable to upload avatar.");

  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  return { path, publicUrl: data.publicUrl };
};

export async function getUserFriends() {
  const response = await axiosInstance.get("/friends", { params: { limit: 50 } });
  return unwrapData(response);
}

export async function getUserFriendsPage(params = {}) {
  const response = await axiosInstance.get("/friends", { params });
  return response.data;
}

export async function getRecommendedUsers(params = {}) {
  const response = await axiosInstance.get("/discover", { params });
  return response.data;
}

export async function getOutgoingFriendReqs() {
  const response = await axiosInstance.get("/friend-requests/outgoing", { params: { limit: 50 } });
  return unwrapData(response);
}

export async function getOutgoingFriendReqsPage(params = {}) {
  const response = await axiosInstance.get("/friend-requests/outgoing", { params });
  return response.data;
}

export async function sendFriendRequest(userId) {
  const response = await axiosInstance.post("/friend-requests", { recipientId: userId });
  return unwrapData(response);
}

export async function getFriendRequests() {
  const response = await axiosInstance.get("/friend-requests", { params: { limit: 50 } });
  return unwrapData(response);
}

export async function getFriendRequestsPage(params = {}) {
  const response = await axiosInstance.get("/friend-requests", { params });
  return response.data;
}

export async function acceptFriendRequest(requestId) {
  const response = await axiosInstance.patch(`/friend-requests/${requestId}`, { status: "accepted" });
  return unwrapData(response);
}

export async function rejectFriendRequest(requestId) {
  const response = await axiosInstance.patch(`/friend-requests/${requestId}`, { status: "rejected" });
  return unwrapData(response);
}

export async function cancelFriendRequest(requestId) {
  const response = await axiosInstance.delete(`/friend-requests/${requestId}`);
  return unwrapData(response);
}

export async function removeFriend(profileId) {
  const response = await axiosInstance.delete(`/friends/${profileId}`);
  return unwrapData(response);
}

export async function getNotifications() {
  const response = await axiosInstance.get("/notifications");
  return unwrapData(response);
}

export async function getNotificationsPage(params = {}) {
  const response = await axiosInstance.get("/notifications", { params });
  return response.data;
}

export async function markNotificationRead(notificationId) {
  const response = await axiosInstance.patch(`/notifications/${notificationId}/read`);
  return unwrapData(response);
}

export async function markAllNotificationsRead() {
  const response = await axiosInstance.patch("/notifications/read-all");
  return unwrapData(response);
}

export async function reportUser(reportData) {
  const response = await axiosInstance.post("/reports", reportData);
  return unwrapData(response);
}

export async function blockUser(profileId) {
  const response = await axiosInstance.post("/blocks", { blockedId: profileId });
  return unwrapData(response);
}

export async function unblockUser(profileId) {
  const response = await axiosInstance.delete(`/blocks/${profileId}`);
  return unwrapData(response);
}

export async function getStreamToken() {
  const response = await axiosInstance.get("/stream/token");
  return unwrapData(response);
}

export async function provisionConversation(partnerId) {
  const response = await axiosInstance.post("/conversations", { partnerId });
  return unwrapData(response);
}

export async function getProfile(username) {
  const response = await axiosInstance.get(`/profiles/${username}`);
  return unwrapData(response);
}

export async function updateProfile(profileData) {
  const response = await axiosInstance.patch("/profiles/me", profileData);
  return unwrapData(response);
}

export async function getPracticeSessions(params = {}) {
  const response = await axiosInstance.get("/practice-sessions", { params });
  return response.data;
}

export async function createPracticeSession(sessionData) {
  const response = await axiosInstance.post("/practice-sessions", sessionData);
  return unwrapData(response);
}

export async function startPracticeSession(sessionId) {
  const response = await axiosInstance.patch(`/practice-sessions/${sessionId}/start`);
  return unwrapData(response);
}

export async function completePracticeSession(sessionId) {
  const response = await axiosInstance.patch(`/practice-sessions/${sessionId}/complete`);
  return unwrapData(response);
}

export async function cancelPracticeSession(sessionId) {
  const response = await axiosInstance.patch(`/practice-sessions/${sessionId}/cancel`);
  return unwrapData(response);
}

export async function getPracticeNotes(sessionId) {
  const response = await axiosInstance.get(`/practice-sessions/${sessionId}/notes`);
  return unwrapData(response);
}

export async function savePracticeNotes({ sessionId, ...notes }) {
  const response = await axiosInstance.put(`/practice-sessions/${sessionId}/notes`, notes);
  return unwrapData(response);
}

export async function getAdminReports(params = {}) {
  const response = await axiosInstance.get("/admin/reports", { params });
  return response.data;
}

export async function reviewAdminReport({ reportId, ...review }) {
  const response = await axiosInstance.patch(`/admin/reports/${reportId}`, review);
  return unwrapData(response);
}

export async function getAdminUsers(params = {}) {
  const response = await axiosInstance.get("/admin/users", { params });
  return response.data;
}

export async function restoreAdminUser({ userId, reason }) {
  const response = await axiosInstance.patch(`/admin/users/${userId}/restore`, { reason });
  return unwrapData(response);
}

export async function suspendAdminUser({ userId, reason }) {
  const response = await axiosInstance.patch(`/admin/users/${userId}/suspend`, { reason });
  return unwrapData(response);
}

export async function getModerationHistory(params = {}) {
  const response = await axiosInstance.get("/admin/moderation-history", { params });
  return response.data;
}

export async function getNotificationPreferences() {
  const response = await axiosInstance.get("/settings/notifications");
  return unwrapData(response);
}

export async function updateNotificationPreferences(preferences) {
  const response = await axiosInstance.put("/settings/notifications", preferences);
  return unwrapData(response);
}

export async function getBlockedUsers() {
  const response = await axiosInstance.get("/blocks");
  return unwrapData(response);
}

export async function deleteAccount() {
  const response = await axiosInstance.delete("/auth/account", { data: { confirmation: "DELETE" } });
  await supabase.auth.signOut({ scope: "local" });
  return unwrapData(response);
}

export async function createVideoCall(partnerId) {
  const response = await axiosInstance.post("/calls", { partnerId });
  return unwrapData(response);
}

export async function authorizeVideoCall(callId) {
  const response = await axiosInstance.get(`/calls/${callId}`);
  return unwrapData(response);
}
