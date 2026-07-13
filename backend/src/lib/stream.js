import { StreamChat } from "stream-chat";

import { env } from "../config/env.js";

let streamClient;
const STREAM_TOKEN_TTL_SECONDS = 60 * 60;

const getStreamClient = () => {
  if (!env.STREAM_API_KEY || !env.STREAM_API_SECRET) {
    throw new Error("Stream API key or secret is missing");
  }

  if (!streamClient) {
    streamClient = StreamChat.getInstance(env.STREAM_API_KEY, env.STREAM_API_SECRET);
  }

  return streamClient;
};

export const upsertStreamUser = async (userData) => {
  await getStreamClient().upsertUsers([userData]);
  return userData;
};

export const generateStreamToken = (userId) => {
  const userIdStr = userId.toString();
  return getStreamClient().createToken(userIdStr, getStreamTokenExpiration());
};

export const getStreamTokenExpiration = (nowSeconds = Math.floor(Date.now() / 1000)) =>
  nowSeconds + STREAM_TOKEN_TTL_SECONDS;

export const directChannelId = (firstUserId, secondUserId) =>
  [firstUserId.toString(), secondUserId.toString()].sort().join("-");

export const provisionDirectChannel = async ({ channelId, memberIds, createdById }) => {
  const channel = getStreamClient().channel("messaging", channelId, {
    members: memberIds,
    created_by_id: createdById,
    meetsphere_type: "direct_friendship",
  });
  await channel.create();

  const { members = [] } = await channel.queryMembers({ user_id: { $in: memberIds } });
  const existingMemberIds = new Set(members.map((member) => member.user_id));
  const missingMemberIds = memberIds.filter((memberId) => !existingMemberIds.has(memberId));
  if (missingMemberIds.length > 0) {
    await channel.addMembers(missingMemberIds);
  }

  return channelId;
};

const isMissingChannelError = (error) =>
  error?.status === 404 || error?.response?.status === 404 || error?.code === 16;

export const revokeDirectChannelAccess = async ({ memberIds }) => {
  const channel = getStreamClient().channel("messaging", directChannelId(...memberIds));

  try {
    await channel.removeMembers(memberIds);
  } catch (error) {
    if (!isMissingChannelError(error)) throw error;
  }
};

export const deactivateStreamUser = async (userId) => {
  await getStreamClient().deactivateUser(userId, { mark_messages_deleted: false });
};

export const reactivateStreamUser = async (userData) => {
  await getStreamClient().reactivateUser(userData.id, { restore_messages: true });
  await upsertStreamUser(userData);
};
