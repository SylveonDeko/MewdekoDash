export type GlobalListCategory =
  | "Scamming"
  | "Raiding"
  | "SpamBot"
  | "Harassment"
  | "Nsfw"
  | "Impersonation"
  | "Other";

export type GlobalListAction = "Ignore" | "Alert" | "QuarantineRole" | "Kick" | "Ban";

export type GlobalListStatus = "Pending" | "Live" | "Rejected" | "Removed";

export type GlobalListAppealStatus = "Open" | "Approved" | "Rejected";

export const GLOBAL_LIST_CATEGORIES: GlobalListCategory[] = [
  "Scamming",
  "Raiding",
  "SpamBot",
  "Harassment",
  "Nsfw",
  "Impersonation",
  "Other",
];

export const GLOBAL_LIST_ACTIONS: GlobalListAction[] = ["Ignore", "Alert", "QuarantineRole", "Kick", "Ban"];

export const GLOBAL_LIST_MAX_SCREENSHOTS = 4;

export interface GlobalListSettings {
  enabled: boolean;
  logChannelId: bigint;
  quarantineRoleId: bigint;
  applyToExisting: boolean;
  actions: Record<GlobalListCategory, GlobalListAction>;
}

export interface GlobalListSettingsPatch {
  enabled?: boolean;
  logChannelId?: bigint;
  quarantineRoleId?: bigint;
  applyToExisting?: boolean;
  actions?: Partial<Record<GlobalListCategory, GlobalListAction>>;
}

export interface GlobalListStanding {
  approved: number;
  rejected: number;
  blocked: boolean;
  reportsToday: number;
  dailyCap: number;
}

export interface GlobalListOverview {
  settings: GlobalListSettings;
  standing: GlobalListStanding;
}

export interface GlobalListEntryItem {
  id: number;
  userId: bigint;
  category: GlobalListCategory;
  status: GlobalListStatus;
  reportCount: number;
  confirmVotes: number;
  disputeVotes: number;
  reportedByMe: boolean;
  myVote: boolean | null;
  decisionNote: string | null;
  decidedAt: string | null;
  dateAdded: string;
}

export interface GlobalListReport {
  id: number;
  guildId: bigint;
  guildName: string | null;
  category: GlobalListCategory;
  reason: string;
  links: string[];
  imageIds: number[];
  dateAdded: string;
}

export interface GlobalListVote {
  guildId: bigint;
  guildName: string | null;
  confirm: boolean;
  note: string | null;
  dateAdded: string;
}

export interface GlobalListAppeal {
  id: number;
  entryId: number;
  userId: bigint;
  category: GlobalListCategory;
  text: string;
  status: GlobalListAppealStatus;
  decisionNote: string | null;
  dateAdded: string;
}

export interface GlobalListEntryDetail {
  entry: GlobalListEntryItem;
  reports: GlobalListReport[];
  votes: GlobalListVote[];
  appeals: GlobalListAppeal[];
}

export interface GlobalListQueue {
  entries: GlobalListEntryItem[];
  appeals: GlobalListAppeal[];
}

export interface GlobalListCommunityStanding {
  guildId: bigint;
  guildName: string | null;
  approved: number;
  rejected: number;
  blocked: boolean;
  resetAt: string | null;
}

export interface GlobalListReviewer {
  userId: bigint;
  addedBy: bigint;
  dateAdded: string;
}

export interface GlobalListReviewerStatus {
  isReviewer: boolean;
  isOwner: boolean;
}

export interface GlobalListReportRequest {
  targetUserId: bigint;
  category: GlobalListCategory;
  reason: string;
  links: string[];
  screenshots: string[];
}

export interface GlobalListReviewRequest {
  approve: boolean;
  note?: string;
  category?: GlobalListCategory;
}
