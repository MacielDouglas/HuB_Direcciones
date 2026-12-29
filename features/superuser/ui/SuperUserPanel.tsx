import { getOwnerOnboardingTokensAction } from "@/features/invitations/applications/inviteToken.action";
import { getSuperUserPanelData } from "@/features/superuser/applications/superuser.action";
import { toOwnerOnboardingToken } from "@/features/superuser/utils/ownerToken";
import { SuperUserConsole } from "./SuperUserConsole";

export default async function SuperUserPanel({ email }: { email: string }) {
  const [rawTokens, data] = await Promise.all([
    getOwnerOnboardingTokensAction(),
    getSuperUserPanelData(),
  ]);

  const organizations = data.organizations.map((org) => ({
    id: org.id,
    name: org.name,
    slug: org.slug,
    createdAt: org.createdAt.toISOString(),
    personCount: org._count.persons,
    cardCount: org._count.cards,
    persons: org.persons.map((person) => ({
      id: person.id,
      name: person.name,
      role: person.role,
      email: person.user?.email ?? null,
    })),
  }));

  const users = data.users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    createdAt: user.createdAt.toISOString(),
    isSuperUser: user.isSuperUser,
    role: user.person?.role ?? null,
    organization: user.person?.organization ?? null,
  }));

  const tokens = rawTokens.map(toOwnerOnboardingToken);

  return (
    <SuperUserConsole email={email} organizations={organizations} users={users} tokens={tokens} />
  );
}
