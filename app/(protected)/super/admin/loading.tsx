import { Skeleton } from "@/components/ui/skeleton";
import {
  SuperAdminCardSkeleton,
  SuperAdminLoadingContainer,
  SuperAdminMobileNavSkeleton,
} from "@/features/superuser/ui/SuperAdminLoadingSkeleton";
import { getServerDictionary } from "@/lib/i18n/server";

export default async function SuperAdminLoading() {
  const t = await getServerDictionary();

  return (
    <SuperAdminLoadingContainer label={t.common.loadingLabels.superAdmin}>
      <section className="relative overflow-hidden rounded-xl bg-surface-dark text-white">
        <Skeleton className="absolute inset-0 size-full bg-brand/10" />
        <div className="relative z-10 flex flex-col gap-7 p-6 sm:p-8 md:p-10">
          <div>
            <Skeleton className="h-5 w-1/3 rounded-md bg-brand/25" />
            <Skeleton className="mt-4 h-[clamp(2.5rem,8vw,4rem)] w-[70%] rounded-lg bg-white/20" />
            <Skeleton className="mt-4 h-4 w-[60%] rounded-md bg-white/15" />
            <Skeleton className="mt-5 h-4 w-1/3 rounded-md bg-white/10" />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4"
              >
                <div className="min-w-0 flex-1">
                  <Skeleton className="h-4 w-32 rounded-md bg-white/15" />
                  <Skeleton className="mt-2 h-9 w-20 rounded-md bg-white/20" />
                </div>
                <Skeleton className="size-10 shrink-0 rounded-full bg-white/10" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mt-4">
        <SuperAdminMobileNavSkeleton />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <SuperAdminCardSkeleton className="lg:col-span-2">
          <div className="flex items-baseline justify-between gap-4">
            <div className="min-w-0 flex-1">
              <Skeleton className="h-5 w-48 rounded-md" />
              <Skeleton className="mt-2 h-4 w-64 max-w-full rounded-md" />
            </div>
            <Skeleton className="h-4 w-10 rounded-md" />
          </div>
          <div className="mt-6 flex h-44 items-end gap-3 sm:gap-4">
            {[40, 65, 50, 80, 60, 100].map((height) => (
              <Skeleton
                key={height}
                className="flex-1 rounded-t-lg"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </SuperAdminCardSkeleton>

        <SuperAdminCardSkeleton>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <Skeleton className="h-5 w-40 rounded-md" />
              <Skeleton className="mt-2 h-4 w-full rounded-md" />
            </div>
            <Skeleton className="h-6 w-10 shrink-0 rounded-full" />
          </div>
          <div className="mt-4 flex flex-col gap-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <Skeleton className="size-9 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1">
                  <Skeleton className="h-4 w-2/3 rounded-md" />
                  <Skeleton className="mt-1.5 h-3 w-1/2 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </SuperAdminCardSkeleton>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {[0, 1].map((item) => (
          <SuperAdminCardSkeleton key={item} className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <Skeleton className="h-5 w-44 rounded-md" />
                <Skeleton className="mt-2 h-4 w-full rounded-md" />
              </div>
              <Skeleton className="h-5 w-20 shrink-0 rounded-md" />
            </div>
            <div className="mt-4 flex flex-col gap-3">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <Skeleton className="h-4 w-1/2 rounded-md" />
                    <Skeleton className="mt-1.5 h-3 w-2/3 rounded-md" />
                  </div>
                  <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
                </div>
              ))}
            </div>
          </SuperAdminCardSkeleton>
        ))}
      </div>
    </SuperAdminLoadingContainer>
  );
}
