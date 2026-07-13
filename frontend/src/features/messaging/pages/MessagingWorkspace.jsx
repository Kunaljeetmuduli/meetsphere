import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MessageCircle, Search, Video } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Channel, Chat, MessageInput, MessageList, Thread, Window } from "stream-chat-react";
import { StreamChat } from "stream-chat";
import "stream-chat-react/dist/css/v2/index.css";

import { EmptyState, ErrorState, ListSkeleton } from "@/components/DataState";
import UserAvatar from "@/components/UserAvatar";
import WorkspaceShell from "@/components/WorkspaceShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PracticeSessionPanel from "@/features/practice/components/PracticeSessionPanel";
import { getMessageTarget } from "@/features/messaging/routing";
import useAuthUser from "@/hooks/useAuthUser";
import { createVideoCall, getStreamToken, getUserFriends, provisionConversation } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import { cn } from "@/lib/utils";
import { useThemeStore } from "@/store/useThemeStore";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const formatMessageTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  const today = new Date();
  return date.toDateString() === today.toDateString()
    ? new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(date)
    : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
};

const MessagingWorkspace = () => {
  const { "*": routeTail = "" } = useParams();
  const targetUserId = getMessageTarget(routeTail);
  const navigate = useNavigate();
  const { authUser } = useAuthUser();
  const { theme } = useThemeStore();
  const [client, setClient] = useState(null);
  const [channels, setChannels] = useState([]);
  const [activeChannel, setActiveChannel] = useState(null);
  const [search, setSearch] = useState("");
  const [streamError, setStreamError] = useState("");
  const [channelError, setChannelError] = useState("");
  const [loadingChannels, setLoadingChannels] = useState(true);
  const [connectionAttempt, setConnectionAttempt] = useState(0);
  const friends = useQuery({ queryKey: queryKeys.friends, queryFn: getUserFriends });
  const token = useQuery({ queryKey: queryKeys.streamToken, queryFn: getStreamToken, enabled: Boolean(authUser) });
  const conversation = useQuery({ queryKey: queryKeys.conversation(targetUserId), queryFn: () => provisionConversation(targetUserId), enabled: Boolean(client && targetUserId), retry: false });

  useEffect(() => {
    if (!authUser) return undefined;
    if (!STREAM_API_KEY) { setStreamError("Messaging is not configured. Add the Stream API key to the frontend environment."); setLoadingChannels(false); return undefined; }
    if (token.isError) { setStreamError("MeetSphere could not authorize your inbox."); setLoadingChannels(false); return undefined; }
    if (!token.data?.token) return undefined;

    let active = true;
    let streamClient;
    let eventListener;
    const connect = async () => {
      setLoadingChannels(true);
      setStreamError("");
      try {
        streamClient = StreamChat.getInstance(STREAM_API_KEY);
        if (streamClient.userID && streamClient.userID !== authUser._id) await streamClient.disconnectUser();
        if (!streamClient.userID) await streamClient.connectUser({ id: authUser._id, name: authUser.fullName, image: authUser.profilePic }, token.data.token);
        const result = await streamClient.queryChannels({ type: "messaging", members: { $in: [authUser._id] } }, { last_message_at: -1 }, { watch: true, state: true, presence: true });
        if (!active) return;
        setClient(streamClient);
        setChannels(result);
        eventListener = streamClient.on((event) => {
          if (!["message.new", "message.read", "notification.message_new", "user.presence.changed"].includes(event.type)) return;
          setChannels((current) => [...current].sort((first, second) => new Date(second.state.last_message_at || second.data?.last_message_at || 0) - new Date(first.state.last_message_at || first.data?.last_message_at || 0)));
        });
      } catch (error) {
        if (active) setStreamError(error.message || "Could not load conversations");
      } finally {
        if (active) setLoadingChannels(false);
      }
    };
    connect();
    return () => { active = false; eventListener?.unsubscribe(); streamClient?.disconnectUser().catch(() => {}); };
  }, [authUser, connectionAttempt, token.data?.token, token.isError]);

  useEffect(() => {
    if (!client || !conversation.data?.channelId || !targetUserId) { setActiveChannel(null); setChannelError(""); return undefined; }
    let active = true;
    const channel = client.channel("messaging", conversation.data.channelId);
    setChannelError("");
    channel.watch().then(() => {
      if (!active) return;
      setActiveChannel(channel);
      setChannels((current) => current.some((item) => item.id === channel.id) ? current : [channel, ...current]);
    }).catch((error) => active && setChannelError(error.message || "Could not open this conversation"));
    return () => { active = false; };
  }, [client, conversation.data?.channelId, targetUserId]);

  const rows = useMemo(() => {
    const friendById = new Map((friends.data || []).map((friend) => [friend._id, friend]));
    const seen = new Set();
    const conversationRows = channels.map((channel) => {
      const partnerMember = Object.values(channel.state.members || {}).find((member) => member.user_id !== authUser?._id);
      const partnerId = partnerMember?.user_id;
      if (partnerId) seen.add(partnerId);
      const friend = friendById.get(partnerId) || { _id: partnerId, fullName: partnerMember?.user?.name || "MeetSphere member", profilePic: partnerMember?.user?.image || "" };
      const lastMessage = channel.state.messages?.at(-1);
      return { friend, lastMessage, unread: channel.countUnread(), online: Boolean(partnerMember?.user?.online) };
    });
    const untouched = (friends.data || []).filter((friend) => !seen.has(friend._id)).map((friend) => ({ friend, lastMessage: null, unread: 0, online: false }));
    return [...conversationRows, ...untouched];
  }, [authUser?._id, channels, friends.data]);
  const selectedPartner = rows.find(({ friend }) => friend._id === targetUserId)?.friend || (targetUserId ? { _id: targetUserId, fullName: "Conversation" } : null);
  const filteredRows = rows.filter(({ friend }) => friend.fullName?.toLowerCase().includes(search.trim().toLowerCase()) || friend.username?.toLowerCase().includes(search.trim().toLowerCase()));
  const loading = friends.isLoading || token.isLoading || loadingChannels;
  const error = friends.isError || token.isError || Boolean(streamError);

  const retry = () => { setStreamError(""); setClient(null); setActiveChannel(null); friends.refetch(); token.refetch(); setConnectionAttempt((value) => value + 1); };
  const retryConversation = () => { setChannelError(""); setActiveChannel(null); conversation.refetch(); };
  const handleVideoCall = async () => {
    if (!activeChannel || !targetUserId) return;
    try {
      const { callId } = await createVideoCall(targetUserId);
      const callUrl = `${window.location.origin}/call/${callId}`;
      await activeChannel.sendMessage({ text: `I started a video call. Join here: ${callUrl}` });
      toast.success("Secure call invitation sent");
      navigate(`/call/${callId}`);
    } catch (callError) { toast.error(callError?.response?.data?.message || "Could not start the call"); }
  };

  const inboxPane = (
    <div className="flex h-full min-h-0 flex-col bg-card">
      <div className="border-b px-5 py-5"><p className="text-xs font-bold uppercase text-primary">Keep talking</p><h1 className="mt-1 font-display text-xl font-bold">Messages</h1><p className="mt-1 text-sm text-muted-foreground">Your practice partners and conversations.</p><div className="relative mt-4"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" placeholder="Search conversations" aria-label="Search conversations" /></div></div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading ? <div className="p-4"><ListSkeleton rows={6} /></div> : error ? <div className="p-4"><ErrorState message={streamError || "Your conversations could not be loaded."} onRetry={retry} /></div> : filteredRows.length ? filteredRows.map(({ friend, lastMessage, unread, online }) => (
          <Link key={friend._id} to={`/messages/${friend._id}`} className={cn("flex min-h-[76px] items-center gap-3 border-b px-4 py-3 transition-colors hover:bg-muted/55", targetUserId === friend._id && "bg-primary/10")}>
            <span className="relative shrink-0"><UserAvatar user={friend} className="size-11" />{online && <span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-card bg-success" aria-label="Online" />}</span>
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{friend.fullName}</span><span className={cn("mt-1 block truncate text-xs", unread > 0 ? "font-semibold text-foreground" : "text-muted-foreground")}>{lastMessage?.text || "Start a conversation"}</span></span>
            <span className="flex shrink-0 flex-col items-end gap-1.5"><span className="text-[11px] text-muted-foreground">{formatMessageTime(lastMessage?.created_at)}</span>{unread > 0 && <Badge className="min-w-5 justify-center px-1.5 text-[10px]">{unread > 99 ? "99+" : unread}</Badge>}</span>
          </Link>
        )) : rows.length ? <div className="p-5"><EmptyState compact icon={Search} title="No conversations found" description="Try a different name or username." /></div> : <div className="p-5"><EmptyState icon={MessageCircle} title="Your inbox is ready" description="Connect with a learner to start a private conversation." action={<Button variant="cobalt" asChild><Link to="/discover">Find a partner</Link></Button>} /></div>}
      </div>
    </div>
  );

  const conversationCanvas = !targetUserId ? (
    <div className="grid h-full place-items-center bg-background px-6 py-10 text-center"><div className="max-w-md"><span className="mx-auto grid size-14 place-items-center rounded-full bg-primary/10 text-primary"><MessageCircle /></span><h2 className="mt-5 font-display text-2xl font-bold">Pick up a conversation.</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Choose someone from your inbox. Calls and guided practice stay inside the conversation when you need them.</p></div></div>
  ) : token.isError || streamError ? (
    <div className="grid h-full place-items-center px-6"><div className="w-full max-w-lg"><ErrorState message={streamError || "MeetSphere could not authorize this conversation."} onRetry={retry} /></div></div>
  ) : conversation.isError ? (
    <div className="grid h-full place-items-center px-6 text-center"><div><h2 className="font-display text-xl font-bold">Conversation unavailable</h2><p className="mt-2 text-sm text-muted-foreground">Only active connections can open a private conversation.</p><Button variant="outline" className="mt-5" asChild><Link to="/messages">Back to messages</Link></Button></div></div>
  ) : channelError ? (
    <div className="grid h-full place-items-center px-6"><div className="w-full max-w-lg"><ErrorState message={channelError} onRetry={retryConversation} /></div></div>
  ) : !client || conversation.isLoading || !activeChannel ? (
    <div className="grid h-full place-items-center"><div className="w-full max-w-lg px-6"><ListSkeleton rows={5} /></div></div>
  ) : (
    <Chat client={client} theme={theme === "dark" ? "messaging dark" : "messaging light"}>
      <Channel channel={activeChannel}>
        <div className="message-workspace flex h-full min-w-0 flex-1">
          <Window>
            <header className="flex h-16 shrink-0 items-center gap-3 border-b bg-card px-3 sm:px-5">
              <Button variant="ghost" size="icon" className="lg:hidden" asChild><Link to="/messages" aria-label="Back to messages"><ArrowLeft /></Link></Button>
              <UserAvatar user={selectedPartner} className="size-9" />
              <div className="min-w-0 flex-1"><h1 className="truncate font-display text-sm font-bold">{selectedPartner?.fullName}</h1><p className="truncate text-xs text-muted-foreground">Private language exchange</p></div>
              <PracticeSessionPanel partnerId={targetUserId} channelId={activeChannel.id} compact />
              <Button variant="ghost" size="icon" onClick={handleVideoCall} aria-label="Start video call"><Video /></Button>
            </header>
            <MessageList />
            <MessageInput focus />
          </Window>
          <Thread />
        </div>
      </Channel>
    </Chat>
  );

  return (
    <WorkspaceShell contextPane={inboxPane} contextWidth="w-[360px]" mainClassName="overflow-hidden bg-background">
      <div className="h-full lg:hidden">{targetUserId ? conversationCanvas : inboxPane}</div>
      <div className="hidden h-full lg:block">{conversationCanvas}</div>
    </WorkspaceShell>
  );
};

export default MessagingWorkspace;
