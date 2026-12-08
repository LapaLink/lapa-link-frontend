"use client"

import { useQuery } from "@tanstack/react-query"
import { Images } from "lucide-react"
import { storyApi } from "@/api"
import { CasePhoto, FormAlert, SectionCard } from "@/components/common"
import { Button, Skeleton } from "@/components/ui"
import type { PublicStoryEntry } from "@/types"

export function StoryEntry({ entry }: { entry: PublicStoryEntry }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 [overflow-wrap:anywhere]">
      <CasePhoto src={entry.photoUrl} alt={entry.caption || "Фото питомца после усыновления"} />
      <p className="text-sm text-muted-foreground">
        {entry.checkpointName && <span>{entry.checkpointName} · </span>}
        <time dateTime={entry.createdAt}>{new Date(entry.createdAt).toLocaleDateString("ru-RU")}</time>
        {entry.dayOffset != null && <span> · Дней дома: {entry.dayOffset}</span>}
      </p>
      {entry.caption && <p className="whitespace-pre-wrap">{entry.caption}</p>}
    </div>
  )
}

export function PublicStory({ caseId }: { caseId: string }) {
  const story = useQuery({
    queryKey: ["story", "public", caseId],
    queryFn: ({ signal }) => storyApi.public(caseId, signal),
  })
  if (story.isPending) return <Skeleton className="h-24 rounded-2xl" />
  if (story.isError) return (
    <SectionCard icon={Images} title="Было / Стало">
      <FormAlert message="Не удалось загрузить историю." />
      <Button variant="outline" onClick={() => void story.refetch()}>Повторить</Button>
    </SectionCard>
  )
  if (!story.data.entries.length) return null
  return (
    <SectionCard icon={Images} title="Было / Стало" fullWidthBody>
      <div className="flex flex-col gap-4">
        <h3 className="font-semibold">Было — спасение и лечение</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {[...story.data.rescuePhotos].sort((a, b) => a.position - b.position).map((photo) => (
            <CasePhoto key={photo.id} src={photo.url} alt="Фото спасения и лечения" />
          ))}
        </div>
        <h3 className="font-semibold">Стало — жизнь дома</h3>
        <ol className="grid gap-4 sm:grid-cols-2">
          {story.data.entries.map((entry) => <li key={entry.id}><StoryEntry entry={entry} /></li>)}
        </ol>
      </div>
    </SectionCard>
  )
}
