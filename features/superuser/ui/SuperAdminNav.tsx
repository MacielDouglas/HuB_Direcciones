"use client";

import { cn } from "@/lib/utils";
import {
  Building2,
  LayoutDashboard,
  type LucideIcon,
  Settings,
  Ticket,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type SuperAdminNavItemId = "overview" | "organizations" | "users" | "tokens" | "system";

export interface SuperAdminNavItem {
  id: SuperAdminNavItemId;
  href: string;
  label: string;
}

const ICONS: Record<SuperAdminNavItemId, LucideIcon> = {
  overview: LayoutDashboard,
  organizations: Building2,
  users: UsersRound,
  tokens: Ticket,
  system: Settings,
};

interface SuperAdminNavProps {
  items: SuperAdminNavItem[];
  ariaLabel: string;
  layout?: "sidebar" | "wrap";
}

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/super/admin") return pathname === "/super/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SuperAdminNav({ items, ariaLabel, layout = "sidebar" }: SuperAdminNavProps) {
  const pathname = usePathname() ?? "";

  if (layout === "wrap") {
    return (
      <nav aria-label={ariaLabel} className="flex flex-wrap gap-2">
        {items.map((item) => {
          const Icon = ICONS[item.id];
          const active = isActivePath(pathname, item.href);
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 flex-1 basis-[calc(50%-0.25rem)] items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:flex-none sm:basis-auto",
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon
                className={cn(
                  "size-4 shrink-0",
                  active ? "text-background" : "text-muted-foreground",
                )}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav aria-label={ariaLabel} className="flex flex-col gap-1">
      {items.map((item) => {
        const Icon = ICONS[item.id];
        const active = isActivePath(pathname, item.href);
        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex min-h-10 items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              active
                ? "bg-brand/10 text-brand dark:bg-brand/20"
                : "text-muted-foreground hover:bg-surface-subtle-light/60 hover:text-foreground dark:hover:bg-surface-subtle-dark/60",
            )}
          >
            <Icon
              className={cn("size-4 shrink-0", active ? "text-brand" : "text-muted-foreground")}
              aria-hidden="true"
            />
            <span className={cn("truncate", active ? "font-semibold" : "font-medium")}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
