import type { CaseGalleryPhoto } from "./cases"

export type PublicStoryEntry = {
  id: string
  photoUrl: string
  caption: string | null
  checkpointName: string | null
  dayOffset: number | null
  createdAt: string
}

export type StoryUpdate = PublicStoryEntry & {
  adoptionRequestId: string
  caseId: string
  checkpointCode: string | null
  status: "PENDING_REVIEW" | "PUBLISHED" | "REJECTED"
  rejectionReason: string | null
}

export type StoryCheckpoint = {
  code: string
  name: string
  offsetDays: number
  required: boolean
  dueAt: string
  completed: boolean
  updateId: string | null
}

export type StoryResponse = {
  adoptionRequestId: string
  caseId: string
  caseTitle: string
  approvedAt: string
  updates: StoryUpdate[]
  checkpoints: StoryCheckpoint[]
}

export type PublicStoryResponse = {
  caseId: string
  caseTitle: string
  rescuePhotos: CaseGalleryPhoto[]
  entries: PublicStoryEntry[]
}

export type UserRatingResponse = {
  userId: string
  points: number
  items: Array<{ code: string; name: string; value: number; points: number }>
}

/** One adopted case per user, ordered by latest approval first by the server. */
export type UserStorySummaryResponse = {
  caseId: string
  caseTitle: string
  coverPhotoUrl: string | null
  approvedAt: string
  publishedEntryCount: number
  lastPublishedEntryAt: string | null
}
