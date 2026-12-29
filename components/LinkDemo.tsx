"use client";

import { useI18n } from "@/lib/i18n/I18nProvider";
import Link from "next/link";

export function LinkDemo() {
  const { t } = useI18n();

  return (
    <Link
      href="/demo"
      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-input bg-transparent px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand dark:text-foreground dark:hover:bg-accent dark:hover:text-accent-foreground"
    >
      {t.login.demoButton}
    </Link>
  );
}
