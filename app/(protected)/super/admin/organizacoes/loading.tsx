import { Skeleton } from "@/components/ui/skeleton";
import {
  SuperAdminCardSkeleton,
  SuperAdminLoadingContainer,
  SuperAdminMobileNavSkeleton,
  SuperAdminPageHeaderSkeleton,
} from "@/features/superuser/ui/SuperAdminLoadingSkeleton";
import { getServerDictionary } from "@/lib/i18n/server";

export default async function SuperAdminOrganizationsLoading() {
  const t = await getServerDictionary();

  return (
    <SuperAdminLoadingContainer label={t.common.loadingLabels.superAdminOrganizations}>
      <SuperAdminPageHeaderSkeleton hasAction />

      <div className="mt-4">
        <SuperAdminMobileNavSkeleton />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Skeleton className="h-11 min-w-0 flex-1 rounded-full" />
        <Skeleton className="h-5 w-36 shrink-0 rounded-md" />
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {[0, 1, 2].map((item) => (
          <SuperAdminCardSkeleton key={item}>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Skeleton className="h-5 w-48 max-w-full rounded-md" />
                  <Skeleton className="h-4 w-24 rounded-md" />
                </div>
                <div className="mt-3 flex flex-wrap gap-3">
                  <Skeleton className="h-4 w-28 rounded-md" />
                  <Skeleton className="h-4 w-24 rounded-md" />
                  <Skeleton className="h-4 w-32 rounded-md" />
                </div>
                <Skeleton className="mt-2 h-4 w-40 max-w-full rounded-md" />
              </div>
              <div className="flex flex-wrap gap-2">
                <Skeleton className="h-11 w-32 rounded-full" />
                <Skeleton className="h-11 w-24 rounded-full" />
                <Skeleton className="h-11 w-28 rounded-full" />
              </div>
            </div>
          </SuperAdminCardSkeleton>
        ))}
      </div>
    </SuperAdminLoadingContainer>
  );
}
