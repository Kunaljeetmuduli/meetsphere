import { ExternalLink } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";

import { ErrorState, ListSkeleton } from "@/components/DataState";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import ProfileDetails from "@/features/profiles/components/ProfileDetails";
import { getProfile } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const ProfilePreviewSheet = ({ username, onOpenChange, renderAction }) => {
  const profile = useQuery({ queryKey: queryKeys.profile(username), queryFn: () => getProfile(username), enabled: Boolean(username) });

  return (
    <Sheet open={Boolean(username)} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto p-0 sm:max-w-[520px]">
        <SheetTitle className="sr-only">Profile preview</SheetTitle>
        <SheetDescription className="sr-only">Review this learner without leaving the current workspace.</SheetDescription>
        {!username || profile.isLoading ? <div className="p-6"><ListSkeleton rows={4} /></div> : profile.isError ? <div className="p-6"><ErrorState message="This profile could not be loaded." onRetry={profile.refetch} /></div> : profile.data ? (
          <>
            <ProfileDetails profile={profile.data} compact action={renderAction?.(profile.data)} />
            <div className="sticky bottom-0 border-t bg-card p-4"><Button variant="outline" className="w-full" asChild><Link to={`/profile/${profile.data.username}`}>Open full profile<ExternalLink /></Link></Button></div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
};

export default ProfilePreviewSheet;
