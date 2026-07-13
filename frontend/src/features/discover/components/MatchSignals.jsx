import { ArrowLeftRight, Clock3, Languages, MessageCircleMore, Signal, Target } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { deriveMatchSignals } from "@/features/discover/matchSignals";

const icons = {
  arrow: ArrowLeftRight,
  clock: Clock3,
  languages: Languages,
  messages: MessageCircleMore,
  signal: Signal,
  target: Target,
};

const MatchSignals = ({ viewer, partner, limit = 3 }) => {
  const signals = deriveMatchSignals(viewer, partner).slice(0, limit);
  if (!signals.length) return null;

  return (
    <div className="flex flex-wrap gap-2" aria-label="Why this person may be a useful match">
      {signals.map((signal) => {
        const Icon = icons[signal.icon] || Languages;
        return (
          <Badge key={signal.id} variant={signal.tone} className="gap-1.5 py-1">
            <Icon className="size-3.5" aria-hidden="true" />
            {signal.label}
          </Badge>
        );
      })}
    </div>
  );
};

export default MatchSignals;
