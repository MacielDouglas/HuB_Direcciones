import { z } from "zod";

export const ORGANIZATION_SLUG_PATTERN = /^[a-z0-9]+(?:[_-][a-z0-9]+)*$/;

export const organizationSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "invalid_org_slug")
  .max(50, "invalid_org_slug")
  .regex(ORGANIZATION_SLUG_PATTERN, "invalid_org_slug");

const optionalSlugSchema = z
  .union([z.literal(""), organizationSlugSchema])
  .optional()
  .transform((value) => (value === "" ? undefined : value));

const organizationNameSchema = z
  .string()
  .trim()
  .min(2, "invalid_org_name")
  .max(50, "invalid_org_name");

export const organizationAdminCreateSchema = z.object({
  name: organizationNameSchema,
  slug: optionalSlugSchema,
});

export const organizationAdminUpdateSchema = z.object({
  organizationId: z.string().trim().min(1).max(64),
  name: organizationNameSchema,
  slug: organizationSlugSchema,
});

export const superuserIdSchema = z.string().trim().min(1).max(64);

export const sendUserToOrganizationSchema = z.object({
  userId: superuserIdSchema,
  organizationId: z.string().trim().min(1).max(64),
});

/** Identificadores persistidos (cuid/uuid) não contêm símbolos nem espaços. */
export const SUPERUSER_ID_PATTERN = /^[A-Za-z0-9_-]+$/;

const persistedIdSchema = z.string().trim().min(1).max(64).regex(SUPERUSER_ID_PATTERN);

export const organizationDeleteSchema = z.object({
  organizationId: persistedIdSchema,
});

export const organizationMemberActionSchema = z.object({
  organizationId: persistedIdSchema,
  personId: persistedIdSchema,
});

export const organizationOwnerRoleSchema = organizationMemberActionSchema.extend({
  makeOwner: z.boolean(),
});

export const superuserTokenIdSchema = persistedIdSchema;

export type OrganizationAdminCreateInput = z.infer<typeof organizationAdminCreateSchema>;
export type OrganizationAdminUpdateInput = z.infer<typeof organizationAdminUpdateSchema>;
export type OrganizationDeleteInput = z.infer<typeof organizationDeleteSchema>;
export type OrganizationMemberActionInput = z.infer<typeof organizationMemberActionSchema>;
export type OrganizationOwnerRoleInput = z.infer<typeof organizationOwnerRoleSchema>;

/**
 * Limpa o que o usuário digita no campo de endereço da organização,
 * mantendo apenas caracteres válidos para o slug.
 */
export function sanitizeOrganizationSlugInput(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\p{M}]/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_-]/g, "")
    .replace(/_{2,}/g, "_")
    .replace(/^[_-]+/, "")
    .slice(0, 50);
}
