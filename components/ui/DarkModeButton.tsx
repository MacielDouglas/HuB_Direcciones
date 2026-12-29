"use client";

import { useI18n } from "@/lib/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Button } from "../ui/button";

// useSyncExternalStore garante valor correto no server vs client sem useEffect
function useIsMounted() {
  return useSyncExternalStore(
    () => () => {}, // subscribe — sem listeners necessários
    () => true, // getSnapshot client — montado
    () => false, // getServerSnapshot — não montado
  );
}

interface DarkModeButtonProps {
  className?: string;
  iconClassName?: string;
}

export default function DarkModeButton({ className, iconClassName }: DarkModeButtonProps = {}) {
  const { setTheme, theme } = useTheme();
  const { t } = useI18n();
  const isMounted = useIsMounted();

  if (!isMounted) {
    return (
      <Button variant="ghost" size="icon" aria-hidden disabled className={className}>
        <Sun className="h-[1.2rem] w-[1.2rem] opacity-0" aria-hidden />
      </Button>
    );
  }

  const isDark = theme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? t.common.themeToLight : t.common.themeToDark}
      className={cn(
        "min-h-11 min-w-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:focus-visible:outline-brand",
        className,
      )}
    >
      <Sun
        className={cn(
          "h-5 w-5 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90 text-muted-foreground",
          iconClassName,
        )}
        aria-hidden="true"
      />
      <Moon
        className={cn(
          "absolute h-5 w-5 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0 text-muted-foreground",
          iconClassName,
        )}
        aria-hidden="true"
      />
    </Button>
  );
}
