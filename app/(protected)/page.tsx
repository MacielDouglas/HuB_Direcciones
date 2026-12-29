import { resolvePostLoginRoute } from "@/domains/auth/post-login-route";
import { getServerDictionary } from "@/lib/i18n/server";
import { getCurrentUser } from "@/server/users";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerDictionary();
  return { title: t.common.home };
}

export default async function Home() {
  const data = await getCurrentUser();
  if (!data) redirect("/login");

  redirect(
    resolvePostLoginRoute({
      isSuperUser: data.isSuperUser,
      hasPerson: Boolean(data.person),
      organizationSlug: data.activeOrganization?.slug,
    }),
  );
}
