import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { meetingSettingsPath } from "../../utils/meeting-routes";

const dir = dirname(fileURLToPath(import.meta.url));

function read(relativePath: string): string {
  return readFileSync(join(dir, relativePath), "utf8");
}

const pageSource = read(
  "../../../../app/(protected)/org/[organizationSlug]/(members)/meeting/config/page.tsx",
);
const screenSource = read("../MeetingSettingsScreen.tsx");
const actionSource = read("../../application/meeting-settings.actions.ts");
const serviceSource = read("../../application/meeting-settings.service.ts");

describe("rota de configurações do Meeting", () => {
  it("usa o segmento 'config'", () => {
    expect(meetingSettingsPath("centro")).toBe("/org/centro/meeting/config");
  });
});

describe("página de configurações do Meeting — controle de acesso", () => {
  it("exige admin/owner/super user no servidor e redireciona membros", () => {
    expect(pageSource).toContain('canAccess(role, "admin")');
    expect(pageSource).toContain("redirect(`/org/${organizationSlug}/reuniones`)");
    expect(pageSource).toContain("getMeetingSettingsSnapshot(organization.id)");
  });

  it("carrega snapshot autorizado e entrega à tela client-folha", () => {
    expect(pageSource).toContain("MeetingSettingsScreen");
    expect(pageSource).toContain("initialUpdatedAtLabel");
    expect(pageSource).toContain("formatSettingsUpdatedAt");
  });

  it("respeita a área segura inferior no mobile", () => {
    expect(pageSource).toContain("env(safe-area-inset-bottom");
  });

  it("tem metadados traduzidos via dicionário do servidor", () => {
    expect(pageSource).toContain("t.meetingSettings.title");
  });
});

describe("MeetingSettingsScreen", () => {
  it("é uma folha client com estados de salvar, descartar e erro", () => {
    expect(screenSource.startsWith('"use client";')).toBe(true);
    expect(screenSource).toContain("saveMeetingSettings");
    expect(screenSource).toContain("meetingSettingsInputSchema.safeParse");
    expect(screenSource).toContain("texts.errors[result.reason]");
    expect(screenSource).toContain("handleDiscard");
  });

  it("expõe dias, horários, limpeza e designações com alvos de toque ≥44px", () => {
    expect(screenSource).toContain('type="time"');
    expect(screenSource).toContain("MEETING_WEEKDAYS.map");
    expect(screenSource).toContain("MEETING_CLEANING_METHODS.map");
    expect(screenSource).toContain("MEETING_DESIGNATIONS.map");
    expect(screenSource).toContain("aria-pressed={active}");
    expect(screenSource).toContain("min-h-11");
    expect(screenSource).toContain("h-11");
  });

  it("mantém pelo menos um método de limpeza e valida horário", () => {
    expect(screenSource).toContain("cleaningValid");
    expect(screenSource).toContain("texts.cleaningMinError");
    expect(screenSource).toContain("meetingTimeSchema.safeParse");
  });

  it("organiza reuniões, limpeza e designações em três abas acessíveis", () => {
    expect(screenSource).toContain('role="tablist"');
    expect(screenSource).toContain('role="tab"');
    expect(screenSource).toContain('role="tabpanel"');
    expect(screenSource).toContain("aria-selected={isActive}");
    expect(screenSource).toContain("aria-controls={`meeting-settings-panel-${tab.id}`}");
    expect(screenSource).toContain("handleTabKeyDown");
    expect(screenSource).toContain("SETTINGS_TABS");
    expect(screenSource).toContain("texts.tabs.meetings");
    expect(screenSource).toContain("texts.tabs.cleaning");
    expect(screenSource).toContain("texts.tabs.designations");
    expect(screenSource).toContain('id="meeting-settings-panel-meetings"');
    expect(screenSource).toContain('id="meeting-settings-panel-cleaning"');
    expect(screenSource).toContain('id="meeting-settings-panel-designations"');
  });
});

describe("Server Action saveMeetingSettings", () => {
  it("valida entrada com Zod e revalida permissão no servidor", () => {
    expect(actionSource).toContain("meetingSettingsInputSchema.safeParse(input)");
    expect(actionSource).toContain("await requireOrgAdminOrOwner(organizationId)");
    expect(actionSource).toContain("organization.slug !== parsedSlug.data");
  });

  it("confirma que as pessoas designadas pertencem à organização e têm usuário", () => {
    expect(actionSource).toContain("organizationId,");
    expect(actionSource).toContain("userId: { not: null }");
    expect(actionSource).toContain("validPeople.length !== personIds.length");
  });

  it("salva configurações e designações em transação e revalida as rotas", () => {
    expect(actionSource).toContain("$transaction");
    expect(actionSource).toContain("meetingSettings.upsert");
    expect(actionSource).toContain("meetingUserDesignation.deleteMany");
    expect(actionSource).toContain("revalidatePath(meetingSettingsPath(organization.slug))");
  });
});

describe("Serviço de leitura das configurações", () => {
  it("exige admin/owner e carrega apenas pessoas vinculadas a usuários da organização", () => {
    expect(serviceSource).toContain("await requireOrgAdminOrOwner(organizationId)");
    expect(serviceSource).toContain("where: { organizationId, userId: { not: null } }");
    expect(serviceSource).toContain("meetingUserDesignation.findMany");
    expect(serviceSource).toContain("organizationId,");
  });
});
