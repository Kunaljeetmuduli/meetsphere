import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, Star } from "lucide-react";
import toast from "react-hot-toast";

import { ErrorState, ListSkeleton } from "@/components/DataState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { getPracticeNotes, savePracticeNotes } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const emptyNotes = { vocabulary: "", reflection: "", rating: null };

const PracticeHistorySheet = ({ session, open, onOpenChange }) => {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(emptyNotes);
  const notes = useQuery({
    queryKey: queryKeys.practiceNotes(session?.id),
    queryFn: () => getPracticeNotes(session.id),
    enabled: Boolean(open && session?.id),
  });
  const save = useMutation({
    mutationFn: savePracticeNotes,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.practiceNotes(session.id), data);
      toast.success("Private notes saved");
    },
    onError: () => toast.error("Could not save private notes"),
  });

  useEffect(() => setDraft(emptyNotes), [session?.id]);
  useEffect(() => {
    if (notes.data === undefined) return;
    setDraft({
      vocabulary: notes.data?.vocabulary || "",
      reflection: notes.data?.reflection || "",
      rating: notes.data?.rating || null,
    });
  }, [notes.data]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{session?.topic || "Practice notes"}</SheetTitle>
          <SheetDescription>Private history from your session with {session?.partner?.fullName || "your practice partner"}.</SheetDescription>
        </SheetHeader>

        {session && <div className="mt-5 flex flex-wrap gap-2"><Badge variant="secondary">{session.language}</Badge><Badge variant="outline">{session.durationMinutes} minutes</Badge></div>}
        {notes.isLoading ? <div className="mt-6"><ListSkeleton rows={2} /></div> : notes.isError ? <div className="mt-6"><ErrorState message="Your private notes could not be loaded." onRetry={notes.refetch} /></div> : (
          <div className="mt-7 space-y-5">
            <div><Label htmlFor="history-vocabulary">Vocabulary and corrections</Label><Textarea id="history-vocabulary" className="mt-2" rows={5} value={draft.vocabulary} onChange={(event) => setDraft((value) => ({ ...value, vocabulary: event.target.value }))} /></div>
            <div><Label htmlFor="history-reflection">Reflection</Label><Textarea id="history-reflection" className="mt-2" rows={5} value={draft.reflection} onChange={(event) => setDraft((value) => ({ ...value, reflection: event.target.value }))} /></div>
            <fieldset><legend className="text-sm font-medium">Session rating</legend><div className="mt-2 grid grid-cols-5 gap-2">{[1, 2, 3, 4, 5].map((rating) => <Button key={rating} type="button" size="icon" variant={draft.rating === rating ? "secondary" : "outline"} aria-label={`Rate session ${rating} out of 5`} aria-pressed={draft.rating === rating} onClick={() => setDraft((value) => ({ ...value, rating }))}><Star className={draft.rating >= rating ? "fill-current" : ""} /></Button>)}</div></fieldset>
            <Button className="w-full" disabled={save.isPending} onClick={() => save.mutate({ sessionId: session.id, ...draft })}>{save.isPending && <LoaderCircle className="animate-spin" />}Save private notes</Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default PracticeHistorySheet;
