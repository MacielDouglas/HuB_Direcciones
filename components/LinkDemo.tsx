"use client";

import { useI18n } from "@/lib/i18n/I18nProvider";
import Link from "next/link";

export function LinkDemo() {
  const { t } = useI18n();

  return (
    <Link
      href="/demo"
      className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full border-2 border-foreground/20 bg-transparent px-5 py-2.5 text-sm font-semibold text-foreground transition-[transform,opacity,background-color] duration-150 ease-out hover:bg-foreground/5 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:focus-visible:outline-brand"
    >
      {t.login.demoButton}
    </Link>
  );
}
