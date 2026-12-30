import { getServerDictionary } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";
import { buildSuperAdminNavItems } from "../utils/navItems";
import { SuperAdminNav } from "./SuperAdminNav";

interface SuperAdminMobileNavProps {
  className?: string;
}

/** Navegação do painel no mobile: botões em flex-wrap, sem scroll horizontal. */
export async function SuperAdminMobileNav({ className }: SuperAdminMobileNavProps) {
  const t = await getServerDictionary();

  return (
    <div className={cn("lg:hidden", className)}>
      <SuperAdminNav
        items={buildSuperAdminNavItems(t)}
        ariaLabel={t.superuser.adminNavLabel}
        layout="wrap"
      />
    </div>
  );
}
