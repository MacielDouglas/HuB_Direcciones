import { resolvePostLoginRoute } from "@/domains/auth/post-login-route";
import SuperUserPanel from "@/features/superuser/ui/SuperUserPanel";
import { getServerDictionary } from "@/lib/i18n/server";
import { getCurrentUser } from "@/server/users";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerDictionary();
  return { title: t.superuser.panelTitle };
}

export default async function SuperAdminPage() {
  const data = await getCurrentUser();
  if (!data) redirect("/login");
  if (!data.isSuperUser) {
    redirect(
      resolvePostLoginRoute({
        isSuperUser: false,
        hasPerson: Boolean(data.person),
        organizationSlug: data.activeOrganization?.slug,
      }),
    );
  }

  return (
    <div className="w-full">
      <SuperUserPanel email={data.user.email} />
    </div>
  );
}
