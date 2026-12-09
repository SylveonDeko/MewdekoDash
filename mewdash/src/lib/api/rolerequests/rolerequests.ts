// lib/api/rolerequests/rolerequests.ts
import { apiRequest } from "../core";
import type { RoleRequestKeywords, RoleRequestRole, RoleRequestSettings } from "./models";

/**
 * Role requests API
 * Maps to Mewdeko.Controllers.RoleRequestsController
 */
export const roleRequestsApi = {
  /** Gets the role request settings */
  get: (guildId: bigint) => apiRequest<RoleRequestSettings>(`RoleRequests/${guildId}`),

  /** Saves every setting at once and returns the saved state */
  update: (guildId: bigint, settings: RoleRequestSettings) =>
    apiRequest<RoleRequestSettings>(`RoleRequests/${guildId}`, "POST", settings),

  /** Lists the roles members can ask for, with keywords and suggestions. Refresh reads onboarding again */
  roles: (guildId: bigint, refresh = false) =>
    apiRequest<RoleRequestRole[]>(`RoleRequests/${guildId}/roles${refresh ? "?refresh=true" : ""}`),

  /** Replaces the keywords of a role and returns the ones saved */
  setKeywords: (guildId: bigint, roleId: bigint, keywords: string[]) =>
    apiRequest<RoleRequestKeywords>(`RoleRequests/${guildId}/keywords/${roleId}`, "POST", { keywords }),
};
