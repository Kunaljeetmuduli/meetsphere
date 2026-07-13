import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useThemeStore } from "@/store/useThemeStore";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useThemeStore();
  const nextTheme = theme === "dark" ? "light" : "dark";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-10"
          onClick={toggleTheme}
          aria-label={`Use ${nextTheme} theme`}
        >
          {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        </Button>
      </TooltipTrigger>
      <TooltipContent>Use {nextTheme} theme</TooltipContent>
    </Tooltip>
  );
};

export default ThemeToggle;

