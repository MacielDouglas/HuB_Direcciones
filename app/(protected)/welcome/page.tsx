import { WELCOME_ROUTE, resolvePostLoginRoute } from "@/domains/auth/post-login-route";
import { WelcomeScreen } from "@/features/invitations/ui/screens/WelcomeScreen";
import { getServerDictionary } from "@/lib/i18n/server";
import { getCurrentUser } from "@/server/users";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerDictionary();
  return { title: t.invitations.welcomeCardTitle };
}

export default async function WelcomePage() {
  const data = await getCurrentUser();
  if (!data) redirect("/login");

  const route = resolvePostLoginRoute({
    isSuperUser: data.isSuperUser,
    hasPerson: Boolean(data.person),
    organizationSlug: data.activeOrganization?.slug,
  });
  if (route !== WELCOME_ROUTE) redirect(route);

  return (
    <div className="w-full">
      <WelcomeScreen userEmail={data.user.email} />
    </div>
  );
}
