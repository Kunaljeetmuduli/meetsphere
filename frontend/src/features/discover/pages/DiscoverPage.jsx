import { useMemo, useState } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion as Motion } from "motion/react";
import { Check, LoaderCircle, Search, SlidersHorizontal, UserPlus, UsersRound, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

import { EmptyState, ErrorState } from "@/components/DataState";
import LanguagePill from "@/components/LanguagePill";
import WorkspaceShell from "@/components/WorkspaceShell";
import MotionList, { MotionListItem } from "@/components/motion/MotionList";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { LANGUAGES } from "@/constants";
import PartnerCard from "@/features/discover/components/PartnerCard";
import ProfilePreviewSheet from "@/features/profiles/components/ProfilePreviewSheet";
import useAuthUser from "@/hooks/useAuthUser";
import { cancelFriendRequest, getOutgoingFriendReqs, getRecommendedUsers, sendFriendRequest } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const levels = ["beginner", "intermediate", "advanced", "native"];

const DiscoverSkeleton = () => (
  <div className="space-y-5" aria-label="Loading partner recommendations">
    <div className="grid overflow-hidden rounded-lg border bg-card md:grid-cols-[30%_1fr]">
      <Skeleton className="min-h-52 rounded-none md:min-h-[300px]" />
      <div className="space-y-4 p-7"><Skeleton className="h-7 w-44" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-4/5" /><div className="flex gap-2"><Skeleton className="h-7 w-32" /><Skeleton className="h-7 w-36" /></div></div>
    </div>
    {[0, 1, 2].map((item) => <div key={item} className="flex items-center gap-4 border-b py-5"><Skeleton className="size-16 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-5 w-40" /><Skeleton className="h-4 w-4/5" /></div></div>)}
  </div>
);

export const RequestAction = ({ user, requestId, sendRequest, cancelRequest }) => {
  const sending = sendRequest.isPending && sendRequest.variables === user._id;
  const cancelling = cancelRequest.isPending && cancelRequest.variables === requestId;
  const busy = sendRequest.isPending || cancelRequest.isPending;

  return requestId ? (
    <Button variant="lime" size="sm" disabled={busy} onClick={() => cancelRequest.mutate(requestId)}>
      <AnimatePresence mode="wait" initial={false}><Motion.span key={cancelling ? "cancelling" : "requested"} className="inline-flex items-center gap-2" initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }}>{cancelling ? <LoaderCircle className="animate-spin" /> : <Check />}{cancelling ? "Cancelling" : "Requested"}</Motion.span></AnimatePresence>
    </Button>
  ) : (
    <Button variant="cobalt" size="sm" disabled={busy} onClick={() => sendRequest.mutate(user._id)}>
      <AnimatePresence mode="wait" initial={false}><Motion.span key={sending ? "sending" : "connect"} className="inline-flex items-center gap-2" initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }}>{sending ? <LoaderCircle className="animate-spin" /> : <UserPlus />}{sending ? "Sending" : "Connect"}</Motion.span></AnimatePresence>
    </Button>
  );
};

const FilterFields = ({ idPrefix, filters, locationDraft, timezoneDraft, setLocationDraft, setTimezoneDraft, setFilter }) => (
  <div className="space-y-4">
    <div className="space-y-2"><Label>They speak</Label><Select value={filters.nativeLanguage || "all"} onValueChange={(value) => setFilter("native", value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Any language</SelectItem>{LANGUAGES.map((language) => <SelectItem key={language} value={language.toLowerCase()}>{language}</SelectItem>)}</SelectContent></Select></div>
    <div className="space-y-2"><Label>They are learning</Label><Select value={filters.learningLanguage || "all"} onValueChange={(value) => setFilter("learning", value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Any language</SelectItem>{LANGUAGES.map((language) => <SelectItem key={language} value={language.toLowerCase()}>{language}</SelectItem>)}</SelectContent></Select></div>
    <div className="space-y-2"><Label>Current level</Label><Select value={filters.proficiencyLevel || "all"} onValueChange={(value) => setFilter("level", value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Any level</SelectItem>{levels.map((level) => <SelectItem key={level} value={level}>{level[0].toUpperCase() + level.slice(1)}</SelectItem>)}</SelectContent></Select></div>
    <div className="space-y-2"><Label htmlFor={`${idPrefix}-location`}>Location</Label><Input id={`${idPrefix}-location`} value={locationDraft} onChange={(event) => setLocationDraft(event.target.value)} placeholder="City or country" /></div>
    <div className="space-y-2"><Label htmlFor={`${idPrefix}-timezone`}>Timezone</Label><Input id={`${idPrefix}-timezone`} value={timezoneDraft} onChange={(event) => setTimezoneDraft(event.target.value)} placeholder="Asia/Kolkata" /></div>
  </div>
);

const DiscoverPage = () => {
  const queryClient = useQueryClient();
  const { authUser } = useAuthUser();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchDraft, setSearchDraft] = useState(searchParams.get("search") || "");
  const [locationDraft, setLocationDraft] = useState(searchParams.get("location") || "");
  const [timezoneDraft, setTimezoneDraft] = useState(searchParams.get("timezone") || "");
  const selectedProfile = searchParams.get("profile");
  const filters = useMemo(() => ({
    search: searchParams.get("search") || undefined,
    nativeLanguage: searchParams.get("native") || undefined,
    learningLanguage: searchParams.get("learning") || undefined,
    proficiencyLevel: searchParams.get("level") || undefined,
    location: searchParams.get("location") || undefined,
    timezone: searchParams.get("timezone") || undefined,
    limit: 12,
  }), [searchParams]);

  const recommendations = useInfiniteQuery({ queryKey: queryKeys.recommendedUsers(filters), queryFn: ({ pageParam }) => getRecommendedUsers({ ...filters, cursor: pageParam }), initialPageParam: undefined, getNextPageParam: (lastPage) => lastPage.meta?.nextCursor || undefined });
  const outgoing = useQuery({ queryKey: queryKeys.outgoingFriendRequests, queryFn: getOutgoingFriendReqs });
  const requestByRecipient = useMemo(() => new Map((outgoing.data || []).map((request) => [request.recipient?._id, request._id])), [outgoing.data]);
  const refreshRequests = () => queryClient.invalidateQueries({ queryKey: queryKeys.outgoingFriendRequests });
  const sendRequest = useMutation({ mutationFn: sendFriendRequest, onSuccess: () => { refreshRequests(); toast.success("Connection request sent"); }, onError: (error) => toast.error(error?.response?.data?.message || "Could not send request") });
  const cancelRequest = useMutation({ mutationFn: cancelFriendRequest, onSuccess: () => { refreshRequests(); toast.success("Request cancelled"); }, onError: (error) => toast.error(error?.response?.data?.message || "Could not cancel request") });

  const updateParams = (updater, replace = true) => {
    const next = new URLSearchParams(searchParams);
    updater(next);
    setSearchParams(next, { replace });
  };
  const setFilter = (key, value) => updateParams((next) => (!value || value === "all") ? next.delete(key) : next.set(key, value));
  const applySearch = (event) => {
    event.preventDefault();
    updateParams((next) => [["search", searchDraft], ["location", locationDraft], ["timezone", timezoneDraft]].forEach(([key, value]) => value.trim() ? next.set(key, value.trim()) : next.delete(key)));
    setMobileFiltersOpen(false);
  };
  const clearFilters = () => {
    setSearchDraft(""); setLocationDraft(""); setTimezoneDraft("");
    updateParams((next) => ["search", "native", "learning", "level", "location", "timezone"].forEach((key) => next.delete(key)));
  };
  const openProfile = (username) => updateParams((next) => next.set("profile", username), false);
  const closeProfile = () => updateParams((next) => next.delete("profile"));

  const hasFilters = Boolean(filters.search || filters.nativeLanguage || filters.learningLanguage || filters.proficiencyLevel || filters.location || filters.timezone);
  const activeFilterCount = [filters.nativeLanguage, filters.learningLanguage, filters.proficiencyLevel, filters.location, filters.timezone].filter(Boolean).length;
  const recommendedUsers = recommendations.data?.pages.flatMap((page) => page.data) || [];
  const partnerAction = (user) => <RequestAction user={user} requestId={requestByRecipient.get(user._id)} sendRequest={sendRequest} cancelRequest={cancelRequest} />;

  const contextPane = (
    <form onSubmit={applySearch} className="flex h-full flex-col">
      <div className="border-b px-5 py-5">
        <p className="text-xs font-bold uppercase text-primary">Discover</p>
        <h1 className="mt-1 font-display text-xl font-bold">Find your people</h1>
        <p className="mt-1 text-sm leading-5 text-muted-foreground">Search by language, place, or practice style.</p>
      </div>
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
        <div className="rounded-lg border bg-primary/5 p-4 text-foreground dark:bg-muted/40">
          <p className="text-xs font-semibold text-muted-foreground">Your exchange</p>
          <div className="mt-3 flex flex-wrap gap-2"><LanguagePill language={authUser?.nativeLanguage} label="Native" /><LanguagePill language={authUser?.learningLanguage} label="Learning" /></div>
          <Link to="/profile" className="mt-3 inline-flex text-xs font-bold text-primary hover:underline">Tune your profile</Link>
        </div>
        <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} className="pl-9" placeholder="Name, bio, or place" aria-label="Search people" /></div>
        <FilterFields idPrefix="desktop-discover" filters={filters} locationDraft={locationDraft} timezoneDraft={timezoneDraft} setLocationDraft={setLocationDraft} setTimezoneDraft={setTimezoneDraft} setFilter={setFilter} />
      </div>
      <div className="flex gap-2 border-t p-4"><Button type="submit" variant="cobalt" className="flex-1"><Search />Find matches</Button>{hasFilters && <Button type="button" variant="ghost" size="icon" onClick={clearFilters} aria-label="Clear filters"><X /></Button>}</div>
    </form>
  );

  return (
    <WorkspaceShell contextPane={contextPane} mainClassName="bg-background">
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-10">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-xs font-bold uppercase text-coral">Conversation lineup</p><h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">People worth talking to.</h1><p className="mt-2 max-w-xl text-sm text-muted-foreground">Every suggestion includes real match signals you can check before connecting.</p></div>
          <Button variant="outline" className="lg:hidden" onClick={() => setMobileFiltersOpen(true)}><SlidersHorizontal />Filters{activeFilterCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-primary text-[10px] text-primary-foreground">{activeFilterCount}</span>}</Button>
        </div>

        <form onSubmit={applySearch} className="relative mt-6 lg:hidden"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} className="pl-9 pr-24" placeholder="Search people" /><Button type="submit" variant="cobalt" size="sm" className="absolute right-1.5 top-1.5">Search</Button></form>

        <div className="mt-8">
          {recommendations.isLoading ? <DiscoverSkeleton /> : recommendations.isError ? <ErrorState message="We could not load partner recommendations. Your filters are still here." onRetry={recommendations.refetch} /> : recommendedUsers.length ? (
            <MotionList className="space-y-2">
              <MotionListItem><PartnerCard user={recommendedUsers[0]} viewer={authUser} action={partnerAction(recommendedUsers[0])} onPreview={openProfile} featured /></MotionListItem>
              <div className="pt-5"><h2 className="font-display text-lg font-bold">More learners</h2></div>
              {recommendedUsers.slice(1).map((user) => <MotionListItem key={user._id}><PartnerCard user={user} viewer={authUser} action={partnerAction(user)} onPreview={openProfile} /></MotionListItem>)}
            </MotionList>
          ) : <EmptyState compact icon={UsersRound} title={hasFilters ? "No one matches that mix yet" : "You are ready. Your lineup is next."} description={hasFilters ? "Try one fewer filter. Your current search will stay ready while you adjust it." : "There are no other completed learner profiles in MeetSphere yet. New people will appear here automatically when they finish onboarding."} action={hasFilters ? <Button variant="outline" onClick={clearFilters}><X />Clear filters</Button> : <Button variant="outline" asChild><Link to="/profile">Review match preferences</Link></Button>} />}
        </div>
        {recommendations.hasNextPage && <div className="flex justify-center py-7"><Button variant="outline" disabled={recommendations.isFetchingNextPage} onClick={() => recommendations.fetchNextPage()}>{recommendations.isFetchingNextPage ? <><LoaderCircle className="animate-spin" />Loading</> : "Show more people"}</Button></div>}
      </div>

      <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-sm">
          <SheetTitle className="font-display">Refine your matches</SheetTitle><SheetDescription>Choose only what matters for your next conversation.</SheetDescription>
          <form onSubmit={applySearch} className="mt-6 space-y-6"><FilterFields idPrefix="mobile-discover" filters={filters} locationDraft={locationDraft} timezoneDraft={timezoneDraft} setLocationDraft={setLocationDraft} setTimezoneDraft={setTimezoneDraft} setFilter={setFilter} /><div className="flex gap-2 border-t pt-4"><Button type="submit" variant="cobalt" className="flex-1">Apply filters</Button>{hasFilters && <Button type="button" variant="ghost" onClick={clearFilters}>Clear</Button>}</div></form>
        </SheetContent>
      </Sheet>
      <ProfilePreviewSheet username={selectedProfile} onOpenChange={(open) => !open && closeProfile()} renderAction={partnerAction} />
    </WorkspaceShell>
  );
};

export default DiscoverPage;
