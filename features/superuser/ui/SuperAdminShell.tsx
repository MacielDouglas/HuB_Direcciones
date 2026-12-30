import { getServerDictionary } from "@/lib/i18n/server";
import { Compass, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { buildSuperAdminNavItems } from "../utils/navItems";
import { SuperAdminNav } from "./SuperAdminNav";

interface SuperAdminShellProps {
  email: string;
  children: ReactNode;
}

export async function SuperAdminShell({ email, children }: SuperAdminShellProps) {
  const t = await getServerDictionary();
  const items = buildSuperAdminNavItems(t);

  return (
    <div className="mx-auto flex w-full items-start">
      <aside className="sticky top-[calc(5rem+env(safe-area-inset-top,0px))] hidden h-[calc(100svh-5rem-env(safe-area-inset-top,0px))] w-64 shrink-0 flex-col border-r border-border bg-card/60 lg:flex">
        <div className="flex items-center gap-2.5 px-5 pb-5 pt-6">
          <span className="grid size-9 place-items-center rounded-xl bg-surface-dark text-brand">
            <Compass className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{t.common.appName}</p>
            <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
              <ShieldCheck className="size-3 text-brand" aria-hidden="true" />
              {t.superuser.eyebrow}
            </p>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4">
          <SuperAdminNav items={items} ariaLabel={t.superuser.adminNavLabel} layout="sidebar" />
        </div>

        <div className="border-t border-border px-5 py-4 mt-auto">
          <p className="font-mono text-[0.75rem] leading-relaxed text-muted-foreground break-all truncate">
            {t.superuser.signedInAs.replace("{email}", email)}
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
