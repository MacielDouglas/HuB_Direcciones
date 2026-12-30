import { describe, expect, it } from "bun:test";
import {
  organizationAdminCreateSchema,
  organizationAdminUpdateSchema,
  organizationDeleteSchema,
  organizationMemberActionSchema,
  organizationOwnerRoleSchema,
  organizationSlugSchema,
  sanitizeOrganizationSlugInput,
  sendUserToOrganizationSchema,
  superuserIdSchema,
  superuserTokenIdSchema,
} from "../organization-admin.schema";

describe("organizationSlugSchema", () => {
  it("aceita slugs com letras minúsculas, números, hífen e sublinhado", () => {
    expect(organizationSlugSchema.safeParse("congregacao-centro").success).toBe(true);
    expect(organizationSlugSchema.safeParse("congregacao_centro_2").success).toBe(true);
  });

  it("normaliza maiúsculas e espaços nas bordas", () => {
    const parsed = organizationSlugSchema.safeParse("  Centro-01  ");
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data).toBe("centro-01");
  });

  it("rejeita espaços internos, acentos, símbolos e tamanhos inválidos", () => {
    expect(organizationSlugSchema.safeParse("centro oeste").success).toBe(false);
    expect(organizationSlugSchema.safeParse("congregação").success).toBe(false);
    expect(organizationSlugSchema.safeParse("centro!").success).toBe(false);
    expect(organizationSlugSchema.safeParse("a").success).toBe(false);
    expect(organizationSlugSchema.safeParse("a".repeat(51)).success).toBe(false);
  });

  it("rejeita payloads maliciosos", () => {
    expect(organizationSlugSchema.safeParse("<script>").success).toBe(false);
    expect(organizationSlugSchema.safeParse("' OR 1=1--").success).toBe(false);
    expect(organizationSlugSchema.safeParse("../../etc/passwd").success).toBe(false);
  });
});

describe("organizationAdminCreateSchema", () => {
  it("aceita nome com slug vazio e deixa o slug opcional", () => {
    const parsed = organizationAdminCreateSchema.safeParse({
      name: "  Congregação Centro  ",
      slug: "",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe("Congregação Centro");
      expect(parsed.data.slug).toBe(undefined);
    }
  });

  it("aceita nome e slug válidos", () => {
    expect(
      organizationAdminCreateSchema.safeParse({ name: "Centro", slug: "centro" }).success,
    ).toBe(true);
  });

  it("rejeita nome curto, longo ou com tipo errado", () => {
    expect(organizationAdminCreateSchema.safeParse({ name: "A" }).success).toBe(false);
    expect(organizationAdminCreateSchema.safeParse({ name: "A".repeat(51) }).success).toBe(false);
    expect(organizationAdminCreateSchema.safeParse({ name: 123 }).success).toBe(false);
    expect(organizationAdminCreateSchema.safeParse({ name: "<b>x</b>" }).success).toBe(true);
  });
});

describe("organizationAdminUpdateSchema", () => {
  it("exige id, nome e slug válidos", () => {
    expect(
      organizationAdminUpdateSchema.safeParse({
        organizationId: "org_123",
        name: "Centro",
        slug: "centro",
      }).success,
    ).toBe(true);
  });

  it("rejeita id vazio e slug inválido", () => {
    expect(
      organizationAdminUpdateSchema.safeParse({
        organizationId: "",
        name: "Centro",
        slug: "centro",
      }).success,
    ).toBe(false);
    expect(
      organizationAdminUpdateSchema.safeParse({
        organizationId: "org_123",
        name: "Centro",
        slug: "Centro Oeste",
      }).success,
    ).toBe(false);
  });
});

describe("superuserIdSchema e sendUserToOrganizationSchema", () => {
  it("valida ids não vazios", () => {
    expect(superuserIdSchema.safeParse("user_123").success).toBe(true);
    expect(superuserIdSchema.safeParse("").success).toBe(false);
    expect(superuserIdSchema.safeParse(null).success).toBe(false);
    expect(
      sendUserToOrganizationSchema.safeParse({ userId: "u1", organizationId: "o1" }).success,
    ).toBe(true);
    expect(
      sendUserToOrganizationSchema.safeParse({ userId: "u1", organizationId: "" }).success,
    ).toBe(false);
  });
});

describe("schemas de administração de organização e tokens", () => {
  it("valida exclusão de organização com id não vazio", () => {
    expect(organizationDeleteSchema.safeParse({ organizationId: "org_1" }).success).toBe(true);
    expect(organizationDeleteSchema.safeParse({ organizationId: "" }).success).toBe(false);
    expect(organizationDeleteSchema.safeParse({ organizationId: "<script>" }).success).toBe(false);
    expect(organizationDeleteSchema.safeParse({ organizationId: "a".repeat(65) }).success).toBe(
      false,
    );
  });

  it("valida ações de membro e promoção/revogação de owner", () => {
    expect(
      organizationMemberActionSchema.safeParse({ organizationId: "org_1", personId: "p_1" })
        .success,
    ).toBe(true);
    expect(
      organizationMemberActionSchema.safeParse({ organizationId: "org_1", personId: null }).success,
    ).toBe(false);

    expect(
      organizationOwnerRoleSchema.safeParse({
        organizationId: "org_1",
        personId: "p_1",
        makeOwner: true,
      }).success,
    ).toBe(true);
    expect(
      organizationOwnerRoleSchema.safeParse({
        organizationId: "org_1",
        personId: "p_1",
        makeOwner: "true",
      }).success,
    ).toBe(false);
  });

  it("rejeita payloads maliciosos na ação de membro", () => {
    expect(
      organizationMemberActionSchema.safeParse({
        organizationId: "org' OR 1=1--",
        personId: "p_1",
      }).success,
    ).toBe(false);
    expect(
      organizationMemberActionSchema.safeParse({
        organizationId: "org_1",
        personId: "p_1",
        extra: "<img onerror=alert(1)>",
      }).success,
    ).toBe(true);
  });

  it("valida id de token", () => {
    expect(superuserTokenIdSchema.safeParse("token_1").success).toBe(true);
    expect(superuserTokenIdSchema.safeParse("").success).toBe(false);
    expect(superuserTokenIdSchema.safeParse(null).success).toBe(false);
    expect(superuserTokenIdSchema.safeParse("x".repeat(65)).success).toBe(false);
  });
});

describe("sanitizeOrganizationSlugInput", () => {
  it("converte para minúsculas e troca espaços por sublinhado", () => {
    expect(sanitizeOrganizationSlugInput("  Centro Oeste ")).toBe("centro_oeste");
  });

  it("remove acentos e símbolos", () => {
    expect(sanitizeOrganizationSlugInput("Congregação #1!!")).toBe("congregacao_1");
  });
});
