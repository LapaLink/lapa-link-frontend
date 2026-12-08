"use client"

import { useQuery } from "@tanstack/react-query"
import { Award } from "lucide-react"
import { usersApi } from "@/api"
import { FormAlert, SectionCard } from "@/components/common"
import { Button, Skeleton } from "@/components/ui"

export function UserRating({ userId }: { userId: string }) {
  const rating = useQuery({
    queryKey: ["users", "rating", userId],
    queryFn: ({ signal }) => usersApi.rating(userId, signal),
  })
  return <SectionCard icon={Award} title="Рейтинг">
    {rating.isPending ? <Skeleton className="h-12" /> : rating.isError ? <>
      <FormAlert message="Не удалось загрузить рейтинг." />
      <Button variant="outline" onClick={() => void rating.refetch()}>Повторить</Button>
    </> : <div className="flex flex-col gap-2">
      <p className="text-2xl font-bold">{rating.data.points} очков</p>
      {!rating.data.items.length ? <p className="text-sm text-muted-foreground">Начните вести историю питомца.</p> : <ul className="flex flex-col gap-2">
        {rating.data.items.map((item) => <li key={item.code}>{item.name}: {item.value} · {item.points} очков</li>)}
      </ul>}
    </div>}
  </SectionCard>
}
