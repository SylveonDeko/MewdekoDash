// lib/api/globallist/globallist.ts
import { apiRequest } from "../core";
import type {
  GlobalListCommunityStanding,
  GlobalListEntryDetail,
  GlobalListEntryItem,
  GlobalListOverview,
  GlobalListQueue,
  GlobalListReportRequest,
  GlobalListReviewRequest,
  GlobalListReviewer,
  GlobalListReviewerStatus,
  GlobalListSettingsPatch,
} from "./models";

export const globalListApi = {
  get: (guildId: bigint) => apiRequest<GlobalListOverview>(`GlobalList/${guildId}`),

  update: (guildId: bigint, patch: GlobalListSettingsPatch) =>
    apiRequest<GlobalListOverview>(`GlobalList/${guildId}`, "POST", patch),

  report: (guildId: bigint, request: GlobalListReportRequest) =>
    apiRequest<{ entryId: number }>(`GlobalList/${guildId}/reports`, "POST", request),

  getOpen: (guildId: bigint) => apiRequest<GlobalListEntryItem[]>(`GlobalList/${guildId}/open`),

  getEntry: (guildId: bigint, entryId: number) =>
    apiRequest<GlobalListEntryDetail>(`GlobalList/${guildId}/entries/${entryId}`),

  getImage: (guildId: bigint, entryId: number, imageId: number) =>
    apiRequest<{ image: string }>(`GlobalList/${guildId}/entries/${entryId}/images/${imageId}`),

  vote: (guildId: bigint, entryId: number, confirm: boolean, note?: string) =>
    apiRequest<void>(`GlobalList/${guildId}/entries/${entryId}/vote`, "POST", { confirm, note }),
};

export interface GlobalListReviewApi {
  getEntry: (entryId: number) => Promise<GlobalListEntryDetail>;
  getImage: (entryId: number, imageId: number) => Promise<{ image: string }>;
  review: (entryId: number, request: GlobalListReviewRequest) => Promise<void>;
  reviewAppeal: (appealId: number, request: GlobalListReviewRequest) => Promise<void>;
  remove?: (entryId: number, note?: string) => Promise<void>;
}

export const globalListReviewApi = {
  getMe: () => apiRequest<GlobalListReviewerStatus>("GlobalListReview/me"),

  getQueue: () => apiRequest<GlobalListQueue>("GlobalListReview/queue"),

  getLive: (userId?: bigint) =>
    apiRequest<GlobalListEntryItem[]>(`GlobalListReview/live${userId ? `?userId=${userId}` : ""}`),

  getEntry: (entryId: number) => apiRequest<GlobalListEntryDetail>(`GlobalListReview/entries/${entryId}`),

  getImage: (entryId: number, imageId: number) =>
    apiRequest<{ image: string }>(`GlobalListReview/entries/${entryId}/images/${imageId}`),

  review: (entryId: number, request: GlobalListReviewRequest) =>
    apiRequest<void>(`GlobalListReview/entries/${entryId}/review`, "POST", request),

  reviewAppeal: (appealId: number, request: GlobalListReviewRequest) =>
    apiRequest<void>(`GlobalListReview/appeals/${appealId}/review`, "POST", request),
};

export const globalListOwnerApi = {
  getQueue: () => apiRequest<GlobalListQueue>("GlobalListOwner/queue"),

  getLive: (userId?: bigint) =>
    apiRequest<GlobalListEntryItem[]>(`GlobalListOwner/live${userId ? `?userId=${userId}` : ""}`),

  getEntry: (entryId: number) => apiRequest<GlobalListEntryDetail>(`GlobalListOwner/entries/${entryId}`),

  getImage: (entryId: number, imageId: number) =>
    apiRequest<{ image: string }>(`GlobalListOwner/entries/${entryId}/images/${imageId}`),

  review: (entryId: number, request: GlobalListReviewRequest) =>
    apiRequest<void>(`GlobalListOwner/entries/${entryId}/review`, "POST", request),

  remove: (entryId: number, note?: string) =>
    apiRequest<void>(`GlobalListOwner/entries/${entryId}/remove`, "POST", { note }),

  reviewAppeal: (appealId: number, request: GlobalListReviewRequest) =>
    apiRequest<void>(`GlobalListOwner/appeals/${appealId}/review`, "POST", request),

  getReviewers: () => apiRequest<GlobalListReviewer[]>("GlobalListOwner/reviewers"),

  addReviewer: (userId: bigint) =>
    apiRequest<GlobalListReviewer[]>("GlobalListOwner/reviewers", "POST", { userId }),

  removeReviewer: (userId: bigint) =>
    apiRequest<GlobalListReviewer[]>(`GlobalListOwner/reviewers/${userId}`, "DELETE"),

  getStanding: () => apiRequest<GlobalListCommunityStanding[]>("GlobalListOwner/standing"),

  resetStanding: (guildId: bigint) =>
    apiRequest<GlobalListCommunityStanding[]>(`GlobalListOwner/standing/${guildId}/reset`, "POST"),
};
