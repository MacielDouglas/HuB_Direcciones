import { cn } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

interface SuperAdminPageHeaderProps {
  title: string;
  hint: string;
  back?: { href: string; label: string };
  action?: ReactNode;
  className?: string;
}

export function SuperAdminPageHeader({
  title,
  hint,
  back,
  action,
  className,
}: SuperAdminPageHeaderProps) {
  return (
    <header className={cn("flex flex-col gap-4", className)}>
      {back ? (
        <Link
          href={back.href}
          className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-full pr-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="grid size-11 place-items-center rounded-full border border-border bg-card">
            <ArrowLeft className="size-4" aria-hidden="true" />
          </span>
          {back.label}
        </Link>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-[clamp(1.75rem,5vw,2.5rem)] font-semibold leading-[1.05] tracking-tight text-foreground">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
            {hint}
          </p>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </header>
  );
}
