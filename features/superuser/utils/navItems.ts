import type { I18nDictionary } from "@/lib/i18n/types";
import type { SuperAdminNavItem } from "../ui/SuperAdminNav";

export function buildSuperAdminNavItems(t: I18nDictionary): SuperAdminNavItem[] {
  return [
    { id: "overview", href: "/super/admin", label: t.superuser.navOverview },
    {
      id: "organizations",
      href: "/super/admin/organizacoes",
      label: t.superuser.navOrganizations,
    },
    { id: "users", href: "/super/admin/usuarios", label: t.superuser.navUsers },
    { id: "tokens", href: "/super/admin/tokens", label: t.superuser.navTokens },
    { id: "system", href: "/super/admin/sistema", label: t.superuser.navSystem },
  ];
}
