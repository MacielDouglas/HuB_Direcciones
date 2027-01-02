/** Rota única da tela de configurações do Meeting. */
export function meetingSettingsPath(organizationSlug: string): string {
  return `/org/${organizationSlug}/meeting/config`;
}
