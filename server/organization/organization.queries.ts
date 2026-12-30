import { getOrganizationBySlugService } from "@/domains/organization/services/getOrganizationBySlug";
import { listOrganizationsService } from "@/domains/organization/services/listOrganizations";
import { cache } from "react";

/** Memoizado por request: layouts e páginas do tenant consultam o mesmo slug. */
export const getOrganizations = cache(async () => {
  return listOrganizationsService();
});

export const getOrganizationBySlug = cache(async (slug: string) => {
  return getOrganizationBySlugService(slug);
});
