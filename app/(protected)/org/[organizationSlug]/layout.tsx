import { OfflineSyncProvider } from "@/features/pwa/core/offline-sync";
import { TenantProvider } from "@/providers/TenantProvider";
import { getOrganizationBySlug } from "@/server/organization/organization.queries";
import { getCurrentUser } from "@/server/users";
import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";

type Props = {
  children: React.ReactNode;
  params: Promise<{ organizationSlug: string }>;
};

export default async function TenantLayout({ children, params }: Props) {
  const { organizationSlug } = await params;

  const [data, organization] = await Promise.all([
    getCurrentUser(),
    getOrganizationBySlug(organizationSlug),
  ]);
  if (!data) redirect("/login");
  if (!organization) notFound();

  const isSuperUser = data.isSuperUser;

  // Permite acesso imediato se acabou de criar a organização (cookie temporário)
  const cookieStore = await cookies();
  const justCreatedOrg = cookieStore.get("just_created_org")?.value;
  const cookieMatches = justCreatedOrg === organizationSlug;

  if (!isSuperUser) {
    if (!data.person?.organizationId) {
      if (cookieMatches) {
        // Remove o cookie para não permitir acesso futuro sem organizationId
        cookieStore.delete("just_created_org");
      } else {
        redirect("/welcome");
      }
    }

    if (data.person.organizationId !== organization.id) {
      notFound();
    }
  }

  const role = isSuperUser ? "superuser" : (data.memberRole?.role ?? null);

  const content = (
    <TenantProvider
      value={{
        organization: {
          id: organization.id,
          name: organization.name,
          slug: organization.slug,
        },
        membership: { role },
      }}
    >
      {children}
    </TenantProvider>
  );

  // Super User não tem organização ativa no layout protegido: sincroniza
  // o contexto offline da organização visitada.
  if (!isSuperUser || !data.person) return content;

  return (
    <OfflineSyncProvider organizationId={organization.id} personId={data.person.id}>
      {content}
    </OfflineSyncProvider>
  );
}
