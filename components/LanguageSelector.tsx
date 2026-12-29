"use client";

import { useHaptic } from "@/app/hooks/useHaptic";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { localeLabels } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";
import { updateUserLanguageAction } from "@/server/users/user.action";
import { Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LanguageSelector({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { locale, setLocale, t } = useI18n();
  const { vibrate } = useHaptic();
  const router = useRouter();
  const locales: Locale[] = ["pt", "es"];
  const [isCompactOpen, setIsCompactOpen] = useState(false);

  function handleChangeLanguage(next: Locale) {
    setLocale(next);
    vibrate("light");
    updateUserLanguageAction({ language: next }).catch(() => {
      /* persistência no banco é best-effort — cookie/localStorage seguem valendo */
    });
    router.refresh();
    if (compact) setIsCompactOpen(false);
  }

  if (compact) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={t.login.chooseLanguage}
            aria-expanded={isCompactOpen}
            onClick={() => setIsCompactOpen((prev) => !prev)}
            className={cn(
              "inline-flex items-center justify-center w-fit min-h-11 rounded-full border border-white/15 bg-white/10 px-3 py-1 backdrop-blur-sm text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
              className,
            )}
          >
            <Languages className="size-4 aria-hidden" />
            <span className="ml-1.5 text-stone-700 dark:text-stone-200 uppercase">
              {locale.toUpperCase()}
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {locales.map((l) => (
            <DropdownMenuItem
              key={l}
              onClick={() => handleChangeLanguage(l)}
              className={cn(
                "text-xs font-medium transition-colors",
                locale === l
                  ? "bg-brand text-brand-foreground font-bold"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent",
              )}
            >
              {localeLabels[l]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Languages className="size-3.5" aria-hidden="true" />
        {t.user.languagePreference}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={cn(
              "inline-flex w-fit min-h-11 rounded-full border border-border bg-card p-1 shadow-xs text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
            )}
          >
            {localeLabels[locale]}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {locales.map((l) => (
            <DropdownMenuItem
              key={l}
              onClick={() => handleChangeLanguage(l)}
              className={cn(
                "text-sm font-medium transition-colors",
                locale === l
                  ? "bg-brand text-brand-foreground font-bold shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {localeLabels[l]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
