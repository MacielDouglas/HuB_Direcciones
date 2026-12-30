import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface SuperAdminLoadingContainerProps {
  label: string;
  className?: string;
  children: ReactNode;
}

export function SuperAdminLoadingContainer({
  label,
  className,
  children,
}: SuperAdminLoadingContainerProps) {
  return (
    <div
      aria-label={label}
      aria-busy="true"
      className={cn(
        "mx-auto w-full max-w-6xl px-4 pb-[max(4rem,env(safe-area-inset-bottom,0px))] pt-5 md:px-8 md:pt-8",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SuperAdminMobileNavSkeleton() {
  return (
    <div className="flex flex-wrap gap-2 lg:hidden" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((item) => (
        <Skeleton
          key={item}
          className="h-11 flex-1 basis-[calc(50%-0.25rem)] rounded-full sm:w-32 sm:flex-none sm:basis-auto"
        />
      ))}
    </div>
  );
}

interface SuperAdminPageHeaderSkeletonProps {
  hasAction?: boolean;
}

export function SuperAdminPageHeaderSkeleton({
  hasAction = false,
}: SuperAdminPageHeaderSkeletonProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 flex-1">
        <Skeleton className="h-[clamp(1.75rem,5vw,2.5rem)] w-2/3 max-w-md rounded-lg" />
        <Skeleton className="mt-3 h-4 w-full max-w-2xl rounded-md" />
        <Skeleton className="mt-2 h-4 w-3/4 max-w-lg rounded-md" />
      </div>
      {hasAction ? <Skeleton className="h-11 w-40 shrink-0 rounded-full" /> : null}
    </div>
  );
}

interface SuperAdminCardSkeletonProps {
  className?: string;
  children: ReactNode;
}

export function SuperAdminCardSkeleton({ className, children }: SuperAdminCardSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("rounded-2xl border border-border bg-card p-4 sm:p-5", className)}
    >
      {children}
    </div>
  );
}
