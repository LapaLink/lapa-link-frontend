import type { PublicStoryResponse, StoryResponse, StoryUpdate } from "@/types"
import { authorizedRequest, request } from "./instance"

export const storyApi = {
  public: (caseId: string, signal?: AbortSignal) =>
    request<PublicStoryResponse>(`/cases/${encodeURIComponent(caseId)}/story`, { signal }),
  own: (requestId: string, signal?: AbortSignal) =>
    authorizedRequest<StoryResponse>(`/adoption-requests/${encodeURIComponent(requestId)}/story`, { signal }),
  /** The JSON part must carry its own content type; let fetch set the multipart boundary. */
  create: (requestId: string, update: { checkpointCode: string | null; caption: string | null }, photo: File) => {
    const body = new FormData()
    body.append("update", new Blob([JSON.stringify(update)], { type: "application/json" }))
    body.append("photo", photo)
    return authorizedRequest<StoryUpdate>(`/adoption-requests/${encodeURIComponent(requestId)}/story`, { method: "POST", body })
  },
  remove: (updateId: string) =>
    authorizedRequest<void>(`/story-updates/${encodeURIComponent(updateId)}`, { method: "DELETE" }),
}
