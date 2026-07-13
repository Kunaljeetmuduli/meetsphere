import { CalendarDays, Clock3, MapPin, MessageSquareText, ShieldCheck, Target, Timer } from "lucide-react";

import LanguagePill from "@/components/LanguagePill";
import UserAvatar from "@/components/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { capitalize, cn } from "@/lib/utils";

const ProfileDetails = ({ profile, action, compact = false, className }) => {
  const joined = profile?.createdAt
    ? new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(new Date(profile.createdAt))
    : null;
  const facts = [
    { icon: MapPin, label: "Location", value: profile?.location || "Not shared" },
    { icon: Clock3, label: "Timezone", value: profile?.timezone?.replaceAll("_", " ") || "UTC" },
    { icon: Timer, label: "Preferred session", value: `${profile?.practicePreferences?.preferredSessionMinutes || 25} minutes` },
    { icon: MessageSquareText, label: "Practice style", value: capitalize(profile?.practicePreferences?.conversationStyle || "mixed") },
    ...(joined ? [{ icon: CalendarDays, label: "Member since", value: joined }] : []),
  ];

  return (
    <article className={cn("bg-card", className)}>
      <header className={cn("relative overflow-hidden border-b bg-primary/5 text-foreground dark:bg-muted/40", compact ? "px-5 pb-6 pt-8" : "px-6 pb-8 pt-10 sm:px-9")}>
        <span className="absolute right-8 top-7 size-16 rotate-12 rounded-lg bg-coral/20" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <UserAvatar user={profile} className={cn("border-border shadow-none", compact ? "size-20" : "size-24")} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className={cn("truncate font-display font-bold", compact ? "text-2xl" : "text-3xl")}>{profile?.fullName}</h1>
                <Badge variant="lime" className="gap-1"><ShieldCheck className="size-3" />Active</Badge>
              </div>
              <p className="mt-1 truncate text-sm text-muted-foreground">@{profile?.username}</p>
            </div>
          </div>
          {action && <div className="relative shrink-0">{action}</div>}
        </div>
      </header>

      <div className={cn(compact ? "px-5 py-6" : "px-6 py-8 sm:px-9")}>
        <div className="flex flex-wrap gap-2">
          <LanguagePill language={profile?.nativeLanguage} label="Native" />
          <LanguagePill language={profile?.learningLanguage} label="Learning" />
          {profile?.proficiencyLevel && <Badge variant="outline">{capitalize(profile.proficiencyLevel)} level</Badge>}
        </div>

        <section className="mt-7 border-t pt-6">
          <h2 className="text-xs font-bold uppercase text-muted-foreground">About</h2>
          <p className="mt-2 text-sm leading-6 text-foreground/80">{profile?.bio || "This learner has not added an introduction yet."}</p>
        </section>

        {profile?.learningGoals?.length > 0 && (
          <section className="mt-6 border-t pt-6">
            <h2 className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground"><Target className="size-4 text-violet" />Practice goals</h2>
            <div className="mt-3 flex flex-wrap gap-2">{profile.learningGoals.map((goal) => <Badge key={goal} variant="violet">{goal}</Badge>)}</div>
          </section>
        )}

        <section className="mt-6 border-t pt-6">
          <h2 className="text-xs font-bold uppercase text-muted-foreground">Practice setup</h2>
          <dl className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2">
            {facts.map(({ icon, label, value }) => {
              const FactIcon = icon;
              return <div key={label} className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-primary"><FactIcon className="size-4" /></span>
                <div><dt className="text-xs font-semibold text-muted-foreground">{label}</dt><dd className="mt-0.5 text-sm font-semibold">{value}</dd></div>
              </div>;
            })}
          </dl>
        </section>
      </div>
    </article>
  );
};

export default ProfileDetails;
