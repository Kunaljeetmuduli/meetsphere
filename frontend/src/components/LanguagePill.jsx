import { Badge } from "@/components/ui/badge";
import { getLanguageFlag } from "@/lib/languages";
import { capitalize } from "@/lib/utils";

const LanguagePill = ({ language, label, variant = "secondary" }) => {
  if (!language) return null;
  const learning = label?.toLowerCase() === "learning";
  return (
    <Badge
      variant={variant}
      className={learning
        ? "gap-2 border-transparent bg-violet/15 px-2.5 text-accent-foreground dark:bg-violet/20 dark:text-foreground"
        : "gap-2 border-transparent bg-lime/25 px-2.5 text-lime-foreground dark:bg-lime/20 dark:text-foreground"}
      data-kind={label?.toLowerCase()}
    >
      <span className="text-sm leading-none" aria-hidden="true">{getLanguageFlag(language)}</span>
      <span className="opacity-70">{label}</span>
      <span>{capitalize(language)}</span>
    </Badge>
  );
};

export default LanguagePill;
