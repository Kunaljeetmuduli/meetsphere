import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BellRing, Check, CheckCheck, MessageCircle, ShieldAlert, UserCheck, UserPlus, Video } from "lucide-react";
import toast from "react-hot-toast";

import { EmptyState, ErrorState, ListSkeleton } from "@/components/DataState";
import PageHeader from "@/components/PageHeader";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getNotificationsPage, markAllNotificationsRead, markNotificationRead } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const notificationCopy = {
  friend_request_received: "sent you a connection request",
  friend_request_accepted: "accepted your connection request",
  friend_request_rejected: "declined your connection request",
  friend_removed: "ended your connection",
  profile_reported: "Your report was received",
  practice_session_created: "created a guided practice session",
  practice_session_started: "started your guided practice session",
  call_started: "started a private video call",
  account_warning: "Your account received a moderation notice",
};

const eventIcons = {
  friend_request_received: UserPlus,
  friend_request_accepted: UserCheck,
  friend_request_rejected: UserCheck,
  friend_removed: UserCheck,
  practice_session_created: MessageCircle,
  practice_session_started: MessageCircle,
  call_started: Video,
  account_warning: ShieldAlert,
  profile_reported: ShieldAlert,
};

const timeLabel = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", month: "short", day: "numeric" }).format(date);
};

const groupNotifications = (items) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const weekAgo = today - (6 * 24 * 60 * 60 * 1000);
  return items.reduce((groups, item) => {
    const timestamp = new Date(item.createdAt).getTime();
    const key = timestamp >= today ? "Today" : timestamp >= weekAgo ? "This week" : "Earlier";
    groups[key].push(item);
    return groups;
  }, { Today: [], "This week": [], Earlier: [] });
};

const NotificationsPage = () => {
  const queryClient = useQueryClient();
  const notifications = useInfiniteQuery({ queryKey: [...queryKeys.notifications, "pages"], queryFn: ({ pageParam }) => getNotificationsPage({ cursor: pageParam, limit: 20 }), initialPageParam: undefined, getNextPageParam: (lastPage) => lastPage.meta?.nextCursor || undefined });
  const updateNotificationCache = (data, notificationId) => {
    if (!data) return data;
    if (data.pages) return { ...data, pages: data.pages.map((page, pageIndex) => ({ ...page, data: { ...page.data, unreadCount: pageIndex === 0 ? Math.max(0, page.data.unreadCount - 1) : page.data.unreadCount, notifications: page.data.notifications.map((item) => item._id === notificationId ? { ...item, readAt: new Date().toISOString() } : item) } })) };
    return { ...data, unreadCount: Math.max(0, data.unreadCount - 1), notifications: data.notifications?.map((item) => item._id === notificationId ? { ...item, readAt: new Date().toISOString() } : item) };
  };
  const markAllInCache = (data) => {
    if (!data) return data;
    if (data.pages) return { ...data, pages: data.pages.map((page) => ({ ...page, data: { ...page.data, unreadCount: 0, notifications: page.data.notifications.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })) } })) };
    return { ...data, unreadCount: 0, notifications: data.notifications?.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })) };
  };
  const optimisticallyUpdate = async (updater) => { await queryClient.cancelQueries({ queryKey: queryKeys.notifications }); const snapshots = queryClient.getQueriesData({ queryKey: queryKeys.notifications }); snapshots.forEach(([key, data]) => queryClient.setQueryData(key, updater(data))); return snapshots; };
  const rollback = (snapshots) => snapshots?.forEach(([key, data]) => queryClient.setQueryData(key, data));
  const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
  const markOne = useMutation({ mutationFn: markNotificationRead, onMutate: (notificationId) => optimisticallyUpdate((data) => updateNotificationCache(data, notificationId)), onError: (_, __, snapshots) => { rollback(snapshots); toast.error("Could not mark this notification as read"); }, onSettled: refresh });
  const markAll = useMutation({ mutationFn: markAllNotificationsRead, onMutate: () => optimisticallyUpdate(markAllInCache), onSuccess: () => toast.success("Notifications marked as read"), onError: (_, __, snapshots) => { rollback(snapshots); toast.error("Could not update notifications"); }, onSettled: refresh });
  const items = notifications.data?.pages.flatMap((page) => page.data.notifications) || [];
  const unreadCount = notifications.data?.pages[0]?.data.unreadCount || 0;
  const groups = groupNotifications(items);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-7 sm:px-7 sm:py-10">
      <PageHeader eyebrow="Activity" title="Notifications" description="Requests, calls, practice sessions, and account updates in one timeline." action={unreadCount > 0 ? <Button variant="outline" onClick={() => markAll.mutate()} disabled={markAll.isPending}><CheckCheck />Mark all read</Button> : null} />
      <div className="mt-8">
        {notifications.isLoading ? <ListSkeleton rows={6} /> : notifications.isError ? <ErrorState onRetry={notifications.refetch} /> : items.length ? Object.entries(groups).map(([label, group]) => group.length ? (
          <section key={label} className="mb-8">
            <h2 className="mb-2 text-xs font-bold uppercase text-muted-foreground">{label}</h2>
            <div>{group.map((item) => {
              const unread = !item.readAt;
              const EventIcon = eventIcons[item.type] || BellRing;
              return <button type="button" key={item._id} onClick={() => unread && markOne.mutate(item._id)} disabled={markOne.isPending && markOne.variables === item._id} className={cn("group flex min-h-20 w-full items-start gap-4 border-b py-4 text-left transition-colors hover:bg-muted/40 sm:px-2", unread && "font-medium")}>
                <span className="relative shrink-0"><UserAvatar user={item.actor} className="size-11" /><span className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full border-2 border-background bg-primary text-primary-foreground"><EventIcon className="size-3" /></span></span>
                <span className="min-w-0 flex-1"><span className="block text-sm leading-5">{item.actor?.fullName && <strong>{item.actor.fullName} </strong>}{notificationCopy[item.type] || "updated your account activity"}</span><span className="mt-1.5 block text-xs font-normal text-muted-foreground">{timeLabel(item.createdAt)}</span></span>
                {unread ? <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" /> : <Check className="mt-1 size-4 shrink-0 text-muted-foreground/55" aria-label="Read" />}
              </button>;
            })}</div>
          </section>
        ) : null) : <EmptyState icon={BellRing} title="You are all caught up" description="New connection and account activity will appear here." />}
      </div>
      {notifications.hasNextPage && <div className="flex justify-center pb-8"><Button variant="outline" disabled={notifications.isFetchingNextPage} onClick={() => notifications.fetchNextPage()}>{notifications.isFetchingNextPage ? "Loading..." : "Load older activity"}</Button></div>}
    </div>
  );
};

export default NotificationsPage;
