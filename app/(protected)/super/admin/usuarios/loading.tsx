import { Skeleton } from "@/components/ui/skeleton";
import {
  SuperAdminCardSkeleton,
  SuperAdminLoadingContainer,
  SuperAdminMobileNavSkeleton,
  SuperAdminPageHeaderSkeleton,
} from "@/features/superuser/ui/SuperAdminLoadingSkeleton";
import { getServerDictionary } from "@/lib/i18n/server";

export default async function SuperAdminUsersLoading() {
  const t = await getServerDictionary();

  return (
    <SuperAdminLoadingContainer label={t.common.loadingLabels.superAdminUsers}>
      <SuperAdminPageHeaderSkeleton />

      <div className="mt-4">
        <SuperAdminMobileNavSkeleton />
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <Skeleton className="h-11 w-full rounded-full" />
        <div className="flex flex-wrap gap-2">
          {[0, 1, 2, 3, 4].map((item) => (
            <Skeleton
              key={item}
              className="h-11 flex-1 basis-[calc(50%-0.25rem)] rounded-full sm:w-32 sm:flex-none sm:basis-auto"
            />
          ))}
        </div>
        <Skeleton className="h-4 w-48 rounded-md" />
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {[0, 1, 2, 3].map((item) => (
          <SuperAdminCardSkeleton key={item}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <Skeleton className="size-11 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Skeleton className="h-5 w-40 max-w-full rounded-md" />
                    <Skeleton className="h-5 w-24 rounded-full" />
                  </div>
                  <Skeleton className="mt-2 h-3.5 w-52 max-w-full rounded-md" />
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Skeleton className="h-6 w-32 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                </div>
              </div>
              <Skeleton className="h-11 w-32 shrink-0 rounded-full" />
            </div>
          </SuperAdminCardSkeleton>
        ))}
      </div>
    </SuperAdminLoadingContainer>
  );
}
