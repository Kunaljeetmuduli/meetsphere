import { getSupabaseAdmin } from "../config/supabase.js";
import { getLanguagesById, getProfilesByIds } from "../services/profile.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createHttpError } from "../utils/httpError.js";
import { serializeProfile } from "../utils/profileSerializer.js";
import { createNotification } from "../services/notification.service.js";
import {
  deactivateStreamUser,
  reactivateStreamUser,
} from "../lib/stream.js";

const toStreamUser = (profile) => ({
  id: profile.id,
  name: profile.full_name || profile.username,
  image: profile.avatar_path || undefined,
});

const loadProfileForModeration = async (supabase, profileId, requiredStatus) => {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, full_name, avatar_path, account_status")
    .eq("id", profileId)
    .eq("account_status", requiredStatus)
    .maybeSingle();
  if (error) throw error;
  return data;
};

export const listReports = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const { cursor, limit, status } = req.query;
  let query = supabase.from("reports").select("*").order("created_at", { ascending: false }).limit(limit + 1);
  if (cursor) query = query.lt("created_at", cursor);
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw error;
  const page = (data || []).slice(0, limit);
  const hasMore = (data || []).length > limit;
  const [profilesById, languagesById] = await Promise.all([
    getProfilesByIds(supabase, page.flatMap((report) => [report.reporter_id, report.reported_id])),
    getLanguagesById(supabase),
  ]);
  const reports = page.map((report) => ({
    id: report.id,
    reporter: serializeProfile(profilesById.get(report.reporter_id), languagesById),
    reported: serializeProfile(profilesById.get(report.reported_id), languagesById),
    reason: report.reason,
    details: report.details,
    status: report.status,
    createdAt: report.created_at,
    reviewedAt: report.reviewed_at,
  }));
  res.status(200).json({ data: reports, meta: { count: reports.length, hasMore, nextCursor: hasMore ? page.at(-1)?.created_at : null } });
});

export const listUsers = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const { cursor, limit, search } = req.query;
  let query = supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(limit + 1);
  if (cursor) query = query.lt("created_at", cursor);
  const safeSearch = search?.replace(/[%_,().]/g, "");
  if (safeSearch) query = query.or(`full_name.ilike.%${safeSearch}%,username.ilike.%${safeSearch}%`);
  const { data, error } = await query;
  if (error) throw error;
  const page = (data || []).slice(0, limit);
  const hasMore = (data || []).length > limit;
  const languagesById = await getLanguagesById(supabase);
  const users = page.map((profile) => serializeProfile(profile, languagesById));
  res.status(200).json({ data: users, meta: { count: users.length, hasMore, nextCursor: hasMore ? page.at(-1)?.created_at : null } });
});

export const listModerationHistory = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const { cursor, limit, targetId } = req.query;
  let query = supabase
    .from("moderation_actions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit + 1);
  if (cursor) query = query.lt("created_at", cursor);
  if (targetId) query = query.eq("target_id", targetId);

  const { data, error } = await query;
  if (error) throw error;

  const page = (data || []).slice(0, limit);
  const hasMore = (data || []).length > limit;
  const [profilesById, languagesById] = await Promise.all([
    getProfilesByIds(supabase, page.flatMap((action) => [action.admin_id, action.target_id])),
    getLanguagesById(supabase),
  ]);
  const actions = page.map((action) => ({
    id: action.id,
    action: action.action,
    reason: action.reason,
    reportId: action.report_id,
    admin: serializeProfile(profilesById.get(action.admin_id), languagesById),
    target: serializeProfile(profilesById.get(action.target_id), languagesById),
    createdAt: action.created_at,
  }));

  res.status(200).json({
    data: actions,
    meta: { count: actions.length, hasMore, nextCursor: hasMore ? page.at(-1)?.created_at : null },
  });
});

export const reviewReport = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  const { data: report, error: reportError } = await supabase.from("reports").select("*").eq("id", req.params.id).maybeSingle();
  if (reportError) throw reportError;
  if (!report) throw createHttpError(404, "Report not found");
  if (report.status !== "open") throw createHttpError(409, "Report has already been reviewed");
  if (report.reported_id === req.user.id) throw createHttpError(400, "You cannot moderate your own account");

  const reportStatus = req.body.decision === "dismiss" ? "dismissed" : "reviewed";
  let streamProfile;
  if (req.body.decision === "suspend") {
    streamProfile = await loadProfileForModeration(supabase, report.reported_id, "active");
    if (!streamProfile) throw createHttpError(404, "Active user not found");
    await deactivateStreamUser(report.reported_id);
  }

  const { data: result, error } = await supabase.rpc("review_report_transaction", {
    p_admin_id: req.user.id,
    p_report_id: report.id,
    p_decision: req.body.decision,
    p_reason: req.body.reason,
  });
  if (error) {
    if (streamProfile) await reactivateStreamUser(toStreamUser(streamProfile));
    throw error;
  }

  if (["warn", "suspend"].includes(req.body.decision)) {
    await createNotification(supabase, { recipientId: report.reported_id, actorId: req.user.id, type: "account_warning", payload: { decision: req.body.decision, reason: req.body.reason } });
  }
  res.status(200).json({ data: { id: result.id, status: reportStatus } });
});

export const suspendUser = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  if (req.params.id === req.user.id) throw createHttpError(400, "You cannot moderate your own account");

  const profile = await loadProfileForModeration(supabase, req.params.id, "active");
  if (!profile) throw createHttpError(404, "Active user not found");

  await deactivateStreamUser(profile.id);
  const { data: result, error } = await supabase.rpc("moderate_profile_transaction", {
    p_admin_id: req.user.id,
    p_target_id: profile.id,
    p_action: "suspend",
    p_reason: req.body.reason,
  });
  if (error) {
    await reactivateStreamUser(toStreamUser(profile));
    throw error;
  }

  await createNotification(supabase, {
    recipientId: req.params.id,
    actorId: req.user.id,
    type: "account_warning",
    payload: { decision: "suspend", reason: req.body.reason },
  });

  res.status(200).json({ data: result });
});

export const restoreUser = asyncHandler(async (req, res) => {
  const supabase = getSupabaseAdmin();
  if (req.params.id === req.user.id) throw createHttpError(400, "You cannot moderate your own account");
  const profile = await loadProfileForModeration(supabase, req.params.id, "suspended");
  if (!profile) throw createHttpError(404, "Suspended user not found");

  await reactivateStreamUser(toStreamUser(profile));
  const { data: result, error } = await supabase.rpc("moderate_profile_transaction", {
    p_admin_id: req.user.id,
    p_target_id: profile.id,
    p_action: "restore",
    p_reason: req.body.reason,
  });
  if (error) {
    await deactivateStreamUser(profile.id);
    throw error;
  }
  await createNotification(supabase, {
    recipientId: req.params.id,
    actorId: req.user.id,
    type: "account_warning",
    payload: { decision: "restore", reason: req.body.reason },
  });
  res.status(200).json({ data: result });
});
