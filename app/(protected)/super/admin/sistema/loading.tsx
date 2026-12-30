import { Skeleton } from "@/components/ui/skeleton";
import {
  SuperAdminCardSkeleton,
  SuperAdminLoadingContainer,
  SuperAdminMobileNavSkeleton,
  SuperAdminPageHeaderSkeleton,
} from "@/features/superuser/ui/SuperAdminLoadingSkeleton";
import { getServerDictionary } from "@/lib/i18n/server";

export default async function SuperAdminSystemLoading() {
  const t = await getServerDictionary();

  return (
    <SuperAdminLoadingContainer label={t.common.loadingLabels.superAdminSystem}>
      <SuperAdminPageHeaderSkeleton />

      <div className="mt-4">
        <SuperAdminMobileNavSkeleton />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        {[0, 1].map((item) => (
          <SuperAdminCardSkeleton key={item} className="p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <Skeleton className="size-11 shrink-0 rounded-2xl" />
              <div className="min-w-0 flex-1">
                <Skeleton className="h-5 w-40 rounded-md" />
                <Skeleton className="mt-2 h-4 w-full rounded-md" />
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-3">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-center justify-between gap-3">
                  <Skeleton className="h-4 w-28 rounded-md" />
                  <Skeleton className="h-4 w-36 rounded-md" />
                </div>
              ))}
            </div>
          </SuperAdminCardSkeleton>
        ))}
      </div>
    </SuperAdminLoadingContainer>
  );
}
