import { Clock3, Pencil } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { EmptyState, ErrorState, ListSkeleton } from "@/components/DataState";
import { Button } from "@/components/ui/button";
import PracticeHistorySheet from "@/features/practice/components/PracticeHistorySheet";
import ProfileDetails from "@/features/profiles/components/ProfileDetails";
import SafetyActions from "@/features/safety/components/SafetyActions";
import useAuthUser from "@/hooks/useAuthUser";
import { getPracticeSessions, getProfile } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import { capitalize } from "@/lib/utils";

const ProfilePage = () => {
  const { authUser } = useAuthUser();
  const { username } = useParams();
  const [selectedSession, setSelectedSession] = useState(null);
  const publicProfile = useQuery({ queryKey: queryKeys.profile(username), queryFn: () => getProfile(username), enabled: Boolean(username) });
  const profile = username ? publicProfile.data : authUser;
  const isOwnProfile = !username || username.toLowerCase() === authUser?.username?.toLowerCase();
  const practiceHistory = useQuery({ queryKey: queryKeys.practiceSessions({ status: "completed", limit: 5 }), queryFn: () => getPracticeSessions({ status: "completed", limit: 5 }), enabled: Boolean(authUser && isOwnProfile) });

  if (username && publicProfile.isLoading) return <div className="mx-auto max-w-4xl p-7"><ListSkeleton rows={4} /></div>;
  if (username && publicProfile.isError) return <div className="mx-auto max-w-3xl p-7"><ErrorState message="This profile is unavailable." onRetry={publicProfile.refetch} /></div>;

  const profileAction = isOwnProfile
    ? <Button variant="outline" asChild><Link to="/settings"><Pencil />Edit profile</Link></Button>
    : authUser ? <SafetyActions user={profile} /> : <Button variant="cobalt" asChild><Link to="/login">Sign in to connect</Link></Button>;

  return (
    <div className="mx-auto w-full max-w-5xl px-0 py-0 sm:px-7 sm:py-8 lg:px-10 lg:py-10">
      <div className="mb-5 hidden items-center justify-between sm:flex"><div><p className="text-xs font-bold uppercase text-primary">{isOwnProfile ? "Your identity" : "Learner profile"}</p><p className="mt-1 text-sm text-muted-foreground">Languages, goals, and practice preferences.</p></div></div>
      <ProfileDetails profile={profile} action={profileAction} className="sm:overflow-hidden sm:rounded-lg sm:border" />

      {isOwnProfile && (
        <section className="px-5 py-8 sm:px-0 sm:py-10" aria-labelledby="practice-history-heading">
          <div><p className="text-xs font-bold uppercase text-violet">Private to you</p><h2 id="practice-history-heading" className="mt-1 font-display text-xl font-bold">Practice history</h2><p className="mt-1 text-sm text-muted-foreground">Completed guided sessions and your private reflections.</p></div>
          <div className="mt-5">
            {practiceHistory.isLoading ? <ListSkeleton rows={3} /> : practiceHistory.isError ? <ErrorState message="Your practice history could not be loaded." onRetry={practiceHistory.refetch} /> : practiceHistory.data?.data?.length ? (
              <div>{practiceHistory.data.data.map((session) => (
                <div key={session.id} className="flex flex-col gap-3 border-b py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div><p className="font-semibold">{session.topic}</p><p className="mt-1 text-sm text-muted-foreground">With {session.partner?.fullName}, {capitalize(session.language)}, {session.durationMinutes} minutes</p></div>
                  <Button variant="outline" size="sm" onClick={() => setSelectedSession(session)}>Review notes</Button>
                </div>
              ))}</div>
            ) : <EmptyState compact icon={Clock3} title="No completed sessions yet" description="Completed guided sessions will appear here." />}
          </div>
        </section>
      )}
      <PracticeHistorySheet session={selectedSession} open={Boolean(selectedSession)} onOpenChange={(open) => !open && setSelectedSession(null)} />
    </div>
  );
};

export default ProfilePage;
