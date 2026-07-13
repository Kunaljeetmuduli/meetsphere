import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Inbox, MessageCircle, Send, UserMinus, UsersRound, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

import ConfirmAction from "@/components/ConfirmAction";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/DataState";
import UserAvatar from "@/components/UserAvatar";
import WorkspaceShell from "@/components/WorkspaceShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ProfileDetails from "@/features/profiles/components/ProfileDetails";
import {
  acceptFriendRequest,
  cancelFriendRequest,
  getFriendRequestsPage,
  getOutgoingFriendReqsPage,
  getProfile,
  getUserFriendsPage,
  rejectFriendRequest,
  removeFriend,
} from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import { cn } from "@/lib/utils";

const modes = [
  { id: "friends", label: "Friends", icon: UsersRound },
  { id: "received", label: "Received", icon: Inbox },
  { id: "sent", label: "Sent", icon: Send },
];

const ConnectionsPage = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = modes.some((mode) => mode.id === searchParams.get("tab")) ? searchParams.get("tab") : "friends";
  const selectedUsername = searchParams.get("profile");
  const updateParams = (changes, replace = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key));
    setSearchParams(next, { replace });
  };
  const pageOptions = (queryKey, queryFn) => ({ queryKey: [...queryKey, "paginated"], queryFn: ({ pageParam }) => queryFn({ cursor: pageParam || undefined, limit: 20 }), initialPageParam: null, getNextPageParam: (lastPage) => lastPage.meta?.nextCursor || undefined });
  const friends = useInfiniteQuery(pageOptions(queryKeys.friends, getUserFriendsPage));
  const requests = useInfiniteQuery(pageOptions(queryKeys.friendRequests, getFriendRequestsPage));
  const outgoing = useInfiniteQuery(pageOptions(queryKeys.outgoingFriendRequests, getOutgoingFriendReqsPage));
  const selectedProfile = useQuery({ queryKey: queryKeys.profile(selectedUsername), queryFn: () => getProfile(selectedUsername), enabled: Boolean(selectedUsername) });

  const friendList = friends.data?.pages.flatMap((page) => page.data) || [];
  const incoming = requests.data?.pages.flatMap((page) => page.data.incomingReqs) || [];
  const sent = outgoing.data?.pages.flatMap((page) => page.data) || [];
  const lists = { friends: friendList, received: incoming, sent };
  const queries = { friends, received: requests, sent: outgoing };
  const counts = { friends: friendList.length, received: incoming.length, sent: sent.length };

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.friends });
    queryClient.invalidateQueries({ queryKey: queryKeys.friendRequests });
    queryClient.invalidateQueries({ queryKey: queryKeys.outgoingFriendRequests });
  };
  const removeFromCache = (data, kind, id) => {
    if (!data?.pages) return data;
    return { ...data, pages: data.pages.map((page) => {
      if (kind === "friends") return { ...page, data: page.data.filter((item) => item._id !== id) };
      if (kind === "received") return { ...page, data: { ...page.data, incomingReqs: page.data.incomingReqs.filter((item) => item._id !== id) } };
      if (kind === "sent") return { ...page, data: page.data.filter((item) => item._id !== id) };
      return page;
    }) };
  };
  const mutation = useMutation({
    mutationFn: ({ action, id }) => action(id),
    onMutate: async ({ kind, id }) => {
      const cacheKey = kind === "friends" ? [...queryKeys.friends, "paginated"] : kind === "received" ? [...queryKeys.friendRequests, "paginated"] : [...queryKeys.outgoingFriendRequests, "paginated"];
      await queryClient.cancelQueries({ queryKey: cacheKey });
      const snapshot = queryClient.getQueryData(cacheKey);
      queryClient.setQueryData(cacheKey, (data) => removeFromCache(data, kind, id));
      return { cacheKey, snapshot };
    },
    onSuccess: (_, variables) => { refresh(); updateParams({ profile: null }); toast.success(variables.successMessage); },
    onError: (error, _, context) => { if (context?.snapshot) queryClient.setQueryData(context.cacheKey, context.snapshot); toast.error(error?.response?.data?.message || "The connection could not be updated"); },
  });

  const relationFor = (username) => {
    if (activeTab === "friends") return friendList.find((item) => item.username === username);
    if (activeTab === "received") return incoming.find((item) => item.sender?.username === username);
    return sent.find((item) => item.recipient?.username === username);
  };
  const profileFor = (item) => activeTab === "friends" ? item : activeTab === "received" ? item.sender : item.recipient;

  const relationshipActions = (profile) => {
    const relation = relationFor(profile?.username);
    if (!relation) return null;
    const busy = mutation.isPending && mutation.variables?.id === relation._id;
    if (activeTab === "friends") return (
      <div className="flex flex-wrap gap-2">
        <Button variant="cobalt" asChild><Link to={`/messages/${profile._id}`}><MessageCircle />Message</Link></Button>
        <ConfirmAction title={`Remove ${profile.fullName}?`} description="This ends the connection. Either person can send a new request later." confirmLabel="Remove" onConfirm={() => mutation.mutate({ action: removeFriend, kind: "friends", id: relation._id, successMessage: "Connection removed" })} trigger={<Button variant="outline" disabled={busy}><UserMinus />Remove</Button>} />
      </div>
    );
    if (activeTab === "received") return <div className="flex gap-2"><Button variant="outline" disabled={busy} onClick={() => mutation.mutate({ action: rejectFriendRequest, kind: "received", id: relation._id, successMessage: "Request declined" })}><X />Decline</Button><Button variant="cobalt" disabled={busy} onClick={() => mutation.mutate({ action: acceptFriendRequest, kind: "received", id: relation._id, successMessage: "You are now connected" })}><Check />Accept</Button></div>;
    return <Button variant="outline" disabled={busy} onClick={() => mutation.mutate({ action: cancelFriendRequest, kind: "sent", id: relation._id, successMessage: "Request cancelled" })}>Cancel request</Button>;
  };

  const activeQuery = queries[activeTab];
  const activeList = lists[activeTab];
  const openProfile = (username) => updateParams({ tab: activeTab, profile: username }, false);
  const selectTab = (tab) => updateParams({ tab, profile: null });
  const emptyCopy = activeTab === "friends" ? [UsersRound, "No connections yet", "Find someone in Discover and start your first language exchange."] : activeTab === "received" ? [Inbox, "No received requests", "New requests from learners will appear here."] : [Send, "No sent requests", "Requests you send remain here until they are answered."];

  const peoplePane = (
    <div className="flex h-full min-h-0 flex-col bg-card">
      <div className="border-b px-5 py-5"><p className="text-xs font-bold uppercase text-primary">Your network</p><h1 className="mt-1 font-display text-xl font-bold">Connections</h1><p className="mt-1 text-sm text-muted-foreground">People and requests, in one place.</p></div>
      <div className="grid grid-cols-3 gap-1 border-b p-2">
        {modes.map((mode) => {
          const ModeIcon = mode.icon;
          return <button key={mode.id} type="button" onClick={() => selectTab(mode.id)} className={cn("flex min-h-14 flex-col items-center justify-center gap-1 rounded-md px-1 text-xs font-semibold transition-colors", activeTab === mode.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")}><ModeIcon className="size-4" /><span>{mode.label}</span><span className="text-[10px] opacity-75">{counts[mode.id]}</span></button>;
        })}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {activeQuery.isLoading ? <div className="p-4"><ListSkeleton rows={5} /></div> : activeQuery.isError ? <div className="p-4"><ErrorState onRetry={activeQuery.refetch} /></div> : activeList.length ? activeList.map((item) => {
          const profile = profileFor(item);
          const selected = profile.username === selectedUsername;
          return <button key={item._id} type="button" onClick={() => openProfile(profile.username)} className={cn("flex w-full items-center gap-3 border-b px-4 py-3 text-left transition-colors hover:bg-muted/70", selected && "bg-primary/10")}><UserAvatar user={profile} className="size-11 shrink-0" /><span className="min-w-0 flex-1"><strong className="block truncate text-sm">{profile.fullName}</strong><span className="mt-0.5 block truncate text-xs text-muted-foreground">{activeTab === "received" ? "Wants to connect" : activeTab === "sent" ? "Waiting for response" : `@${profile.username}`}</span></span>{activeTab !== "friends" && <Badge variant={activeTab === "received" ? "warning" : "secondary"}>{activeTab === "received" ? "New" : "Pending"}</Badge>}</button>;
        }) : <div className="p-5"><EmptyState compact icon={emptyCopy[0]} title={emptyCopy[1]} description={emptyCopy[2]} action={activeTab === "friends" ? <Button variant="cobalt" asChild><Link to="/discover">Discover people</Link></Button> : null} /></div>}
      </div>
      {activeQuery.hasNextPage && <div className="border-t p-3"><Button variant="ghost" className="w-full" disabled={activeQuery.isFetchingNextPage} onClick={() => activeQuery.fetchNextPage()}>{activeQuery.isFetchingNextPage ? "Loading..." : "Load more"}</Button></div>}
    </div>
  );

  return (
    <WorkspaceShell contextPane={peoplePane} contextWidth="w-[340px]" mainClassName="bg-background">
      <div className="lg:hidden">
        {selectedUsername ? (
          <div className="min-h-full bg-card">
            <div className="sticky top-0 z-10 flex items-center gap-3 border-b bg-card px-4 py-3"><Button variant="ghost" size="icon" onClick={() => updateParams({ profile: null })} aria-label="Back to connections"><X /></Button><div><p className="font-display text-sm font-bold">Connection details</p><p className="text-xs text-muted-foreground">Back to {activeTab}</p></div></div>
            {selectedProfile.isLoading ? <div className="p-5"><ListSkeleton rows={5} /></div> : selectedProfile.isError ? <div className="p-5"><ErrorState message="This profile could not be loaded." onRetry={selectedProfile.refetch} /></div> : <ProfileDetails profile={selectedProfile.data} compact action={relationshipActions(selectedProfile.data)} />}
          </div>
        ) : peoplePane}
      </div>
      <div className="hidden min-h-full lg:block">
        {selectedUsername ? selectedProfile.isLoading ? <div className="mx-auto max-w-3xl p-10"><ListSkeleton rows={5} /></div> : selectedProfile.isError ? <div className="mx-auto max-w-2xl p-10"><ErrorState message="This profile could not be loaded." onRetry={selectedProfile.refetch} /></div> : <div className="mx-auto max-w-4xl px-8 py-10"><ProfileDetails profile={selectedProfile.data} action={relationshipActions(selectedProfile.data)} /></div> : (
          <div className="grid min-h-full place-items-center px-8 py-12 text-center"><div className="max-w-md"><span className="mx-auto grid size-14 place-items-center rounded-full bg-primary/10 text-primary"><UsersRound /></span><h2 className="mt-5 font-display text-2xl font-bold">Choose someone to catch up with.</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Select a friend or request from the left. Their profile and the right relationship actions will stay together here.</p></div></div>
        )}
      </div>
    </WorkspaceShell>
  );
};

export default ConnectionsPage;
