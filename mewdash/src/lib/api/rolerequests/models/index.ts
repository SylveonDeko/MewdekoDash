/** A system that lets members give themselves a role */
export type RoleRequestSource = "selfAssignable" | "roleMenu" | "reactionRole" | "onboarding";

/** A guild's role request settings, as the bot reads and writes them */
export interface RoleRequestSettings {
  enabled: boolean;
  useSelfAssignable: boolean;
  useRoleMenus: boolean;
  useReactionRoles: boolean;
  useOnboarding: boolean;
  channelIds: bigint[];
  cooldownSeconds: number;
  channelCapPerMinute: number;
  backoffThreshold: number;
  backoffWindowSeconds: number;
  backoffSeconds: number;
  minMemberAgeMinutes: number;
  replyWhenNotAssignable: boolean;
  deleteAfterSeconds: number;
  embedTitle?: string | null;
  embedDescription?: string | null;
  embedColor?: number | null;
  ideaChannelId?: bigint | null;
  useAi?: boolean;
  /** Whether the server has an Anthropic key and model saved in its AI chat settings. Read only */
  aiAvailable?: boolean;
}

/** A role members can ask for, with its saved keywords and suggested ones */
export interface RoleRequestRole {
  roleId: bigint;
  name: string;
  position: number;
  sources: RoleRequestSource[];
  keywords: string[];
  suggestions: string[];
}

/** The keywords saved for a role */
export interface RoleRequestKeywords {
  keywords: string[];
}
