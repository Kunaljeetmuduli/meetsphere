import { getSupabaseAdmin } from "../config/supabase.js";

export const requireActiveAccount = async (req, res, next) => {
  try {
    const supabase = getSupabaseAdmin();
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("account_status, is_onboarded")
      .eq("id", req.user.id)
      .maybeSingle();
    if (error) throw error;
    if (!profile?.is_onboarded) {
      return res.status(403).json({ message: "Complete onboarding to continue", code: "ONBOARDING_REQUIRED", requestId: req.requestId });
    }
    if (profile?.account_status === "suspended") {
      return res.status(403).json({ message: "Account suspended", code: "ACCOUNT_SUSPENDED", requestId: req.requestId });
    }
    return next();
  } catch (error) {
    return next(error);
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.app_metadata?.role !== "admin") {
    return res.status(403).json({ message: "Administrator access required", code: "ADMIN_REQUIRED", requestId: req.requestId });
  }
  return next();
};
