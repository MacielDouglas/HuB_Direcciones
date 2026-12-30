import { Skeleton } from "@/components/ui/skeleton";
import {
  SuperAdminCardSkeleton,
  SuperAdminLoadingContainer,
  SuperAdminMobileNavSkeleton,
  SuperAdminPageHeaderSkeleton,
} from "@/features/superuser/ui/SuperAdminLoadingSkeleton";
import { getServerDictionary } from "@/lib/i18n/server";

export default async function SuperAdminTokensLoading() {
  const t = await getServerDictionary();

  return (
    <SuperAdminLoadingContainer label={t.common.loadingLabels.superAdminTokens}>
      <SuperAdminPageHeaderSkeleton hasAction />

      <div className="mt-4">
        <SuperAdminMobileNavSkeleton />
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <Skeleton className="h-11 w-full rounded-full" />
        <div className="flex flex-wrap gap-2">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton
              key={item}
              className="h-11 flex-1 basis-[calc(50%-0.25rem)] rounded-full sm:w-32 sm:flex-none sm:basis-auto"
            />
          ))}
        </div>
        <Skeleton className="h-4 w-44 rounded-md" />
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {[0, 1, 2].map((item) => (
          <SuperAdminCardSkeleton key={item}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1">
                <Skeleton className="h-6 w-44 max-w-full rounded-md" />
                <div className="mt-3 flex flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-56 max-w-full rounded-md" />
                  <Skeleton className="h-3.5 w-48 max-w-full rounded-md" />
                  <Skeleton className="h-3.5 w-40 max-w-full rounded-md" />
                </div>
              </div>
              <Skeleton className="h-6 w-20 shrink-0 rounded-full" />
            </div>
            <div className="mt-4 border-t border-border pt-3">
              <Skeleton className="h-11 w-full rounded-full sm:w-56" />
            </div>
          </SuperAdminCardSkeleton>
        ))}
      </div>
    </SuperAdminLoadingContainer>
  );
}
