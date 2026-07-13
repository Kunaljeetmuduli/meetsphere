import { StreamClient } from "@stream-io/node-sdk";
import { env } from "../config/env.js";

let videoServerClient;

const getVideoServerClient = () => {
  if (!env.STREAM_API_KEY || !env.STREAM_API_SECRET) throw new Error("Stream API key or secret is missing");
  if (!videoServerClient) videoServerClient = new StreamClient(env.STREAM_API_KEY, env.STREAM_API_SECRET);
  return videoServerClient;
};

export const createVideoCall = async ({ callId, creatorId, memberIds, channelId }) => {
  const client = getVideoServerClient();
  const call = client.video.call("default", callId);
  await call.getOrCreate({
    notify: true,
    data: {
      created_by_id: creatorId,
      members: memberIds.map((userId) => ({ user_id: userId })),
      custom: { meetsphere_channel_id: channelId },
    },
  });
};

export const getCallMemberIds = async (callId) => {
  const call = getVideoServerClient().video.call("default", callId);
  const response = await call.queryMembers({ limit: 100 });
  return (response.members || [])
    .map((member) => member.user_id || member.user?.id)
    .filter(Boolean);
};

export const userCanAccessCall = async ({ callId, userId }) =>
  (await getCallMemberIds(callId)).includes(userId);

export const generateVideoCallToken = ({ callId, userId }) =>
  getVideoServerClient().generateCallToken({
    user_id: userId,
    call_cids: [`default:${callId}`],
    validity_in_seconds: 60 * 60,
  });
