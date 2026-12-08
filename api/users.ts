import type { PublicProfile, UserRatingResponse, UserStorySummaryResponse } from "@/types"
import { authorizedRequest, request } from "./instance"

export const usersApi = {
  /** Public adopted pets, including those without published updates. */
  stories: (userId: string, signal?: AbortSignal) =>
    request<UserStorySummaryResponse[]>(
      `/users/${encodeURIComponent(userId)}/stories`,
      { signal },
    ),
  rating: (userId: string, signal?: AbortSignal) =>
    authorizedRequest<UserRatingResponse>(
      `/users/${encodeURIComponent(userId)}/rating`,
      { signal },
    ),
  /** Public profile; 404 USER_NOT_FOUND for a missing, deleted or inactive user. */
  get: (userId: string, signal?: AbortSignal) =>
    authorizedRequest<PublicProfile>(`/users/${encodeURIComponent(userId)}`, {
      signal,
    }),
}
