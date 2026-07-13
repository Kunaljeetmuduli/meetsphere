import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, CheckCircle2, Clock3, LoaderCircle, Play, X } from "lucide-react";
import toast from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
import { ErrorState, ListSkeleton } from "@/components/DataState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import useAuthUser from "@/hooks/useAuthUser";
import {
  cancelPracticeSession,
  completePracticeSession,
  createPracticeSession,
  getPracticeNotes,
  getPracticeSessions,
  savePracticeNotes,
  startPracticeSession,
} from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const prompts = [
  "Describe a recent experience and ask two follow-up questions.",
  "Plan a weekend in a city where this language is spoken.",
  "Compare two foods, films, or traditions you both know.",
  "Explain a small challenge and discuss possible solutions.",
];

const PracticeSessionPanel = ({ partnerId, channelId, compact = false }) => {
  const { authUser } = useAuthUser();
  const queryClient = useQueryClient();
  const [now, setNow] = useState(Date.now());
  const [reviewSessionId, setReviewSessionId] = useState(null);
  const [draft, setDraft] = useState({
    language: authUser?.learningLanguage || "english",
    topic: "Everyday conversation",
    prompt: prompts[0],
    durationMinutes: 25,
  });
  const sessions = useQuery({
    queryKey: queryKeys.practiceSessions({ limit: 20 }),
    queryFn: () => getPracticeSessions({ limit: 20 }),
    refetchInterval: 15_000,
  });
  const activeSession = useMemo(
    () => sessions.data?.data?.find((session) => session.streamChannelId === channelId && ["planned", "active"].includes(session.status)),
    [channelId, sessions.data]
  );
  const currentSession = activeSession || sessions.data?.data?.find((session) => session.id === reviewSessionId);
  const notes = useQuery({
    queryKey: queryKeys.practiceNotes(currentSession?.id),
    queryFn: () => getPracticeNotes(currentSession.id),
    enabled: Boolean(currentSession?.id),
  });
  const [noteDraft, setNoteDraft] = useState({ vocabulary: "", reflection: "", rating: null });

  useEffect(() => setNoteDraft({ vocabulary: "", reflection: "", rating: null }), [currentSession?.id]);
  useEffect(() => {
    if (notes.data === undefined) return;
    setNoteDraft({ vocabulary: notes.data?.vocabulary || "", reflection: notes.data?.reflection || "", rating: notes.data?.rating || null });
  }, [notes.data]);
  useEffect(() => {
    if (currentSession?.status !== "active") return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [currentSession?.status]);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["practiceSessions"] });
  const transition = useMutation({
    mutationFn: ({ action, id }) => action(id),
    onSuccess: (_, variables) => {
      if (variables.reviewAfter) setReviewSessionId(variables.id);
      refresh();
      toast.success(variables.message);
    },
    onError: (error) => toast.error(error?.response?.data?.message || "Session could not be updated"),
  });
  const create = useMutation({
    mutationFn: createPracticeSession,
    onSuccess: () => { refresh(); toast.success("Practice session created"); },
    onError: (error) => toast.error(error?.response?.data?.message || "Could not create session"),
  });
  const saveNotes = useMutation({
    mutationFn: savePracticeNotes,
    onSuccess: () => toast.success("Private notes saved"),
    onError: () => toast.error("Could not save notes"),
  });

  const remainingSeconds = currentSession?.status === "active"
    ? Math.max(0, currentSession.durationMinutes * 60 - Math.floor((now - new Date(currentSession.startedAt).getTime()) / 1000))
    : currentSession?.durationMinutes * 60 || 0;
  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
  const seconds = String(remainingSeconds % 60).padStart(2, "0");

  return (
    <Sheet>
      <SheetTrigger asChild><Button size={compact ? "icon" : "sm"} variant={currentSession ? "violet" : "ghost"} aria-label={currentSession ? "Open active practice session" : "Start a practice session"}><BookOpen />{!compact && (currentSession?.status === "completed" ? "Session notes" : currentSession ? "Practice active" : "Practice session")}</Button></SheetTrigger>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader><SheetTitle>Guided practice</SheetTitle><SheetDescription>Give this conversation a goal, prompt, and a clear stopping point.</SheetDescription></SheetHeader>

        {sessions.isLoading ? <div className="mt-7"><ListSkeleton rows={2} /></div> : sessions.isError ? <div className="mt-7"><ErrorState message="Practice sessions could not be loaded." onRetry={sessions.refetch} /></div> : currentSession ? (
          <div className="mt-7 space-y-6">
            <div className="rounded-lg bg-violet/10 p-6 text-center">
              <Badge variant={currentSession.status === "active" ? "violet" : "secondary"}>{currentSession.status}</Badge>
              <p className="mt-4 font-semibold">{currentSession.topic}</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{currentSession.prompt}</p>
              {currentSession.status !== "completed" && <div className="mx-auto mt-5 grid size-36 place-items-center rounded-full border-4 border-violet/35 bg-card"><p className="font-mono text-3xl font-bold tabular-nums" aria-live="polite">{minutes}:{seconds}</p></div>}
              <p className="mt-1 text-xs text-muted-foreground">{currentSession.language} practice</p>
            </div>
            {currentSession.status !== "completed" && <div className="flex gap-2">
              {currentSession.status === "planned" ? <><Button className="flex-1" disabled={transition.isPending} onClick={() => transition.mutate({ action: startPracticeSession, id: currentSession.id, message: "Practice session started" })}><Play />Start</Button><Button variant="outline" disabled={transition.isPending} onClick={() => transition.mutate({ action: cancelPracticeSession, id: currentSession.id, message: "Session cancelled" })}><X />Cancel</Button></> : <Button className="w-full" disabled={transition.isPending} onClick={() => transition.mutate({ action: completePracticeSession, id: currentSession.id, message: "Practice session completed", reviewAfter: true })}><CheckCircle2 />Complete session</Button>}
            </div>}
            {notes.isLoading ? <ListSkeleton rows={2} /> : notes.isError ? <ErrorState message="Your private notes could not be loaded." onRetry={notes.refetch} /> : <div className="space-y-4 border-t pt-6">
              <div><Label htmlFor="vocabulary">Private vocabulary notes</Label><Textarea id="vocabulary" className="mt-2" rows={4} value={noteDraft.vocabulary} onChange={(event) => setNoteDraft((value) => ({ ...value, vocabulary: event.target.value }))} placeholder="Words, expressions, and corrections only you can see" /></div>
              {currentSession.status === "completed" && <>
                <div><Label htmlFor="reflection">Private reflection</Label><Textarea id="reflection" className="mt-2" rows={4} value={noteDraft.reflection} onChange={(event) => setNoteDraft((value) => ({ ...value, reflection: event.target.value }))} placeholder="What felt easier, and what would you like to practice next?" /></div>
                <fieldset><legend className="text-sm font-medium">How useful was this session?</legend><div className="mt-2 grid grid-cols-5 gap-2">{[1, 2, 3, 4, 5].map((rating) => <Button key={rating} type="button" size="sm" variant={noteDraft.rating === rating ? "secondary" : "outline"} aria-pressed={noteDraft.rating === rating} onClick={() => setNoteDraft((value) => ({ ...value, rating }))}>{rating}</Button>)}</div></fieldset>
              </>}
              <Button variant="outline" className="w-full" disabled={saveNotes.isPending} onClick={() => saveNotes.mutate({ sessionId: currentSession.id, ...noteDraft })}>{saveNotes.isPending && <LoaderCircle className="animate-spin" />}Save private notes</Button>
              {currentSession.status === "completed" && <Button className="w-full" onClick={() => setReviewSessionId(null)}>Start another session</Button>}
            </div>}
          </div>
        ) : (
          <div className="mt-7 space-y-5">
            <div className="space-y-2"><Label>Practice language</Label><Input value={draft.language} onChange={(event) => setDraft((value) => ({ ...value, language: event.target.value }))} /></div>
            <div className="space-y-2"><Label>Topic</Label><Input value={draft.topic} onChange={(event) => setDraft((value) => ({ ...value, topic: event.target.value }))} /></div>
            <div className="space-y-2"><Label>Conversation prompt</Label><Select value={draft.prompt} onValueChange={(prompt) => setDraft((value) => ({ ...value, prompt }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{prompts.map((prompt) => <SelectItem key={prompt} value={prompt}>{prompt}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label>Duration</Label><div className="grid grid-cols-3 gap-2">{[15, 25, 45].map((duration) => <Button key={duration} type="button" variant={draft.durationMinutes === duration ? "secondary" : "outline"} onClick={() => setDraft((value) => ({ ...value, durationMinutes: duration }))}><Clock3 />{duration}m</Button>)}</div></div>
            <Button className="w-full" disabled={create.isPending || draft.topic.trim().length < 3} onClick={() => create.mutate({ ...draft, partnerId })}>{create.isPending && <LoaderCircle className="animate-spin" />}Create session</Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default PracticeSessionPanel;
