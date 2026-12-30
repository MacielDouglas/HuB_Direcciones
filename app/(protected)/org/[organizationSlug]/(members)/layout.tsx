import { canAccess } from "@/lib/autorize";
import { getOrganizationBySlug } from "@/server/organization/organization.queries";
import { getCurrentUser } from "@/server/users";
import { notFound, redirect } from "next/navigation";

export default async function MemberLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ organizationSlug: string }>;
}) {
  const { organizationSlug } = await params;
  const [data, org] = await Promise.all([
    getCurrentUser(),
    getOrganizationBySlug(organizationSlug),
  ]);
  const role = data?.isSuperUser ? "superuser" : (data?.memberRole?.role ?? null);

  if (!role || !canAccess(role as "member", "member")) redirect(`/org/${organizationSlug}/home`);

  // A org da URL precisa existir e ser a org ativa do usuário —
  // impede enumeração de slugs de outras organizações.
  if (!org) notFound();
  if (!data?.isSuperUser && data?.person.organizationId !== org.id) redirect("/welcome");

  return <>{children}</>;
}
