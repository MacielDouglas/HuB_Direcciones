import { Skeleton } from "@/components/ui/skeleton";
import {
  SuperAdminCardSkeleton,
  SuperAdminLoadingContainer,
  SuperAdminMobileNavSkeleton,
  SuperAdminPageHeaderSkeleton,
} from "@/features/superuser/ui/SuperAdminLoadingSkeleton";
import { getServerDictionary } from "@/lib/i18n/server";

export default async function SuperAdminOrganizationDetailLoading() {
  const t = await getServerDictionary();

  return (
    <SuperAdminLoadingContainer
      label={t.common.loadingLabels.superAdminOrganization}
      className="pt-4 md:pt-6"
    >
      <Skeleton className="h-11 w-36 rounded-full" />
      <div className="mt-4">
        <SuperAdminPageHeaderSkeleton hasAction />
      </div>

      <div className="mt-4">
        <SuperAdminMobileNavSkeleton />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Skeleton className="h-4 w-28 rounded-md" />
        <Skeleton className="h-4 w-36 rounded-md" />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="bg-card px-4 py-4">
            <Skeleton className="h-4 w-20 rounded-md" />
            <Skeleton className="mt-2 h-9 w-16 rounded-md" />
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <SuperAdminCardSkeleton className="p-5 sm:p-6 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <div className="min-w-0 flex-1">
              <Skeleton className="h-5 w-40 rounded-md" />
              <Skeleton className="mt-2 h-4 w-64 max-w-full rounded-md" />
            </div>
            <Skeleton className="h-5 w-16 rounded-md" />
          </div>
          <div className="mt-4 flex flex-col">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="flex flex-col gap-3 border-b border-border py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <Skeleton className="size-10 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1">
                    <Skeleton className="h-4 w-40 max-w-full rounded-md" />
                    <Skeleton className="mt-1.5 h-3.5 w-52 max-w-full rounded-md" />
                  </div>
                </div>
                <Skeleton className="h-11 w-36 rounded-full" />
              </div>
            ))}
          </div>
        </SuperAdminCardSkeleton>

        <SuperAdminCardSkeleton className="h-fit p-5 sm:p-6">
          <Skeleton className="h-5 w-40 rounded-md" />
          <Skeleton className="mt-2 h-4 w-full rounded-md" />
          <div className="mt-4 flex flex-col gap-3 rounded-xl bg-surface-subtle-light px-4 py-3 dark:bg-surface-subtle-dark">
            {[0, 1].map((item) => (
              <div key={item} className="flex items-center justify-between gap-3">
                <Skeleton className="h-4 w-20 rounded-md" />
                <Skeleton className="h-4 w-28 rounded-md" />
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <Skeleton className="h-11 w-full rounded-full" />
            <Skeleton className="h-11 w-full rounded-full" />
            <Skeleton className="h-11 w-full rounded-full" />
          </div>
        </SuperAdminCardSkeleton>
      </div>
    </SuperAdminLoadingContainer>
  );
}
