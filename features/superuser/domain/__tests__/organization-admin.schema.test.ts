import { describe, expect, it } from "bun:test";
import {
  organizationAdminCreateSchema,
  organizationAdminUpdateSchema,
  organizationSlugSchema,
  sanitizeOrganizationSlugInput,
  sendUserToOrganizationSchema,
  superuserIdSchema,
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

describe("sanitizeOrganizationSlugInput", () => {
  it("converte para minúsculas e troca espaços por sublinhado", () => {
    expect(sanitizeOrganizationSlugInput("  Centro Oeste ")).toBe("centro_oeste");
  });

  it("remove acentos e símbolos", () => {
    expect(sanitizeOrganizationSlugInput("Congregação #1!!")).toBe("congregacao_1");
  });
});
