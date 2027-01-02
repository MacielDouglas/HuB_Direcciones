import type { Role } from "@/domains/member/types/role.types";
import type {
  MeetingDesignation,
  MeetingSettingsValues,
} from "@/features/meetings/domain/meeting-settings-options";

/** Usuário vinculado à organização disponível para receber designações. */
export interface MeetingSettingsMember {
  personId: string;
  name: string;
  email: string;
  role: Role | null;
  designations: MeetingDesignation[];
}

/** Dados serializáveis entregues à tela de configurações. */
export interface MeetingSettingsSnapshot {
  settings: MeetingSettingsValues;
  updatedAt: string | null;
  members: MeetingSettingsMember[];
}
