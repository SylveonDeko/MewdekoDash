// lib/api/wizard/wizard.ts
import { apiRequest } from "../core";
import type {
  WizardChecklistResponse,
  WizardCompleteResponse,
  WizardDecisionResponse,
  WizardStateResponse,
  WizardStateUpdateRequest
} from "./models";

/**
 * Wizard/Setup API
 * Maps to Mewdeko.Controllers.WizardController
 */
export const wizardApi = {
  /**
   * Determines whether to show wizard for user and guild
   * @param userId The user ID
   * @param guildId The guild ID
   * @returns Wizard decision
   */
  shouldShowWizard: (userId: bigint, guildId: bigint) =>
    apiRequest<WizardDecisionResponse>(
      `Wizard/should-show/${userId}/${guildId}`,
    ),

  /**
   * Gets current wizard state for a guild
   * @param guildId The guild ID
   * @returns Wizard state
   */
  getWizardState: (guildId: bigint) =>
    apiRequest<WizardStateResponse>(`Wizard/state/${guildId}`),

  /**
   * Updates wizard state for a guild
   * @param guildId The guild ID
   * @param request State update request
   */
  updateWizardState: (guildId: bigint, request: WizardStateUpdateRequest) =>
    apiRequest<void>(`Wizard/state/${guildId}`, "POST", request),

  /**
   * Completes the wizard setup
   * @param userId The user ID
   * @param guildId The guild ID
   * @param configuredFeatures Array of configured feature IDs
   * @returns Completion result
   */
  completeWizard: (
    userId: bigint,
    guildId: bigint,
    configuredFeatures: string[],
  ) =>
    apiRequest<WizardCompleteResponse>(
      `Wizard/complete/${userId}/${guildId}`,
      "POST",
      configuredFeatures,
    ),

  /**
   * Skips the wizard for a guild
   * @param guildId The guild ID
   * @param userId User ID who is skipping
   */
  skipWizard: (guildId: bigint, userId: bigint) =>
    apiRequest<void>(`Wizard/skip/${guildId}`, "POST", userId),

  /**
   * Clears a guild's wizard completed and skipped flags so the wizard is offered again
   * @param guildId The guild ID
   * @param userId Optional user whose completed-guild list should also be cleared
   * @returns The wizard state after the reset
   */
  resetWizard: (guildId: bigint, userId?: bigint) =>
    apiRequest<WizardStateResponse>(
      `Wizard/reset/${guildId}`,
      "POST",
      userId ?? null,
    ),

  /**
   * Gets the getting started checklist for a guild
   * @param guildId The guild ID
   * @returns Whether to show the checklist and which items are configured
   */
  getChecklist: (guildId: bigint | string) =>
    apiRequest<WizardChecklistResponse>(`Wizard/checklist/${guildId}`),

  /**
   * Closes the getting started checklist for a guild
   * @param guildId The guild ID
   */
  dismissChecklist: (guildId: bigint | string) =>
    apiRequest<void>(`Wizard/checklist/${guildId}/dismiss`, "POST"),

  /**
   * Checks bot permissions in a guild
   * @param guildId The guild ID
   * @returns Permission check results
   */
  checkBotPermissions: (guildId: bigint) =>
    apiRequest<any>(`Wizard/permissions/${guildId}`),
};
