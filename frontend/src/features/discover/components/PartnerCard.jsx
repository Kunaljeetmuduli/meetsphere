import { ArrowRight, MapPin, Sparkles } from "lucide-react";
import { motion as Motion } from "motion/react";

import LanguagePill from "@/components/LanguagePill";
import UserAvatar from "@/components/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import MatchSignals from "@/features/discover/components/MatchSignals";
import { capitalize } from "@/lib/utils";

const NameButton = ({ user, onPreview, className = "" }) => (
  <button type="button" onClick={() => onPreview(user.username)} className={`text-left transition-colors duration-160 hover:text-primary ${className}`}>
    {user.fullName}
  </button>
);

const FeaturedPartner = ({ user, viewer, action, onPreview }) => (
  <Motion.article
    className="grid overflow-hidden rounded-lg border bg-card md:grid-cols-[minmax(220px,30%)_1fr]"
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
  >
    <button
      type="button"
      onClick={() => onPreview(user.username)}
      className="group relative min-h-48 overflow-hidden bg-coral/85 p-6 text-left text-coral-foreground md:min-h-[300px]"
      aria-label={`Preview ${user.fullName}'s profile`}
    >
      <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-2.5 py-1 text-xs font-bold text-foreground">
        <Sparkles className="size-3.5 text-coral" /> Featured today
      </span>
      <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4">
        <UserAvatar user={user} className="size-24 border-4 border-background/85 shadow-none transition-transform duration-220 group-hover:scale-[1.03]" />
        <span className="grid size-10 place-items-center rounded-full bg-background text-foreground transition-transform duration-160 group-hover:translate-x-1"><ArrowRight /></span>
      </div>
    </button>

    <div className="flex min-w-0 flex-col p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-bold leading-tight"><NameButton user={user} onPreview={onPreview} /></h2>
          <p className="mt-1 text-sm text-muted-foreground">@{user.username}</p>
        </div>
        {user.location && <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground"><MapPin className="size-3.5" />{user.location}</span>}
      </div>

      <p className="mt-5 max-w-2xl text-sm leading-6 text-foreground/75">
        {user.bio || "Ready to meet a useful practice partner and start a real conversation."}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <LanguagePill language={user.nativeLanguage} label="Native" />
        <LanguagePill language={user.learningLanguage} label="Learning" />
        {user.proficiencyLevel && <Badge variant="outline">{capitalize(user.proficiencyLevel)} level</Badge>}
      </div>
      <div className="mt-5"><MatchSignals viewer={viewer} partner={user} /></div>
      {user.matchReason && <p className="mt-5 border-l-2 border-coral pl-3 text-sm font-medium leading-5">{user.matchReason}</p>}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
        <Button variant="ghost" className="-ml-3" onClick={() => onPreview(user.username)}>See profile<ArrowRight /></Button>
        {action}
      </div>
    </div>
  </Motion.article>
);

const CompactPartner = ({ user, viewer, action, onPreview }) => (
  <Motion.article
    className="grid gap-4 border-b py-5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:gap-5"
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
  >
    <button type="button" onClick={() => onPreview(user.username)} className="w-fit rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" aria-label={`Preview ${user.fullName}'s profile`}>
      <UserAvatar user={user} className="size-14 sm:size-16" />
    </button>
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="truncate font-display text-lg font-bold"><NameButton user={user} onPreview={onPreview} /></h3>
        {user.location && <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3" />{user.location}</span>}
      </div>
      <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{user.bio || "Ready for a useful language exchange."}</p>
      <div className="mt-2"><MatchSignals viewer={viewer} partner={user} limit={2} /></div>
    </div>
    <div className="flex items-center gap-2 sm:justify-end">
      <Button variant="ghost" size="icon" onClick={() => onPreview(user.username)} aria-label={`Preview ${user.fullName}`}><ArrowRight /></Button>
      {action}
    </div>
  </Motion.article>
);

const PartnerCard = ({ user, viewer, action, onPreview, featured = false }) => featured
  ? <FeaturedPartner user={user} viewer={viewer} action={action} onPreview={onPreview} />
  : <CompactPartner user={user} viewer={viewer} action={action} onPreview={onPreview} />;

export default PartnerCard;
