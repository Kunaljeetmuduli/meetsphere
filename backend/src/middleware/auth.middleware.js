import { getSupabaseAdmin } from "../config/supabase.js";

export const protectRoute = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: "Authentication required", code: "UNAUTHORIZED", requestId: req.requestId });
    }

    const supabase = getSupabaseAdmin();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ message: "Session is invalid or expired", code: "UNAUTHORIZED", requestId: req.requestId });
    }

    req.authToken = token;
    req.authUser = user;
    req.user = {
      id: user.id,
      _id: user.id,
      email: user.email,
      user_metadata: user.user_metadata || {},
      app_metadata: user.app_metadata || {},
    };

    next();
  } catch (error) {
    next(error);
  }
};
