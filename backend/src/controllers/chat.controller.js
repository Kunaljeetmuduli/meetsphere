import { generateStreamToken } from "../lib/stream.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getStreamToken = asyncHandler(async (req, res) => {
  res.status(200).json({ data: { token: generateStreamToken(req.user.id) } });
});
