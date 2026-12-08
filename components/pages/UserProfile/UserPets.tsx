"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { PawPrint, UserX } from "lucide-react"
import { ApiError, usersApi } from "@/api"
import { CasePhoto, EmptyState, FormAlert, SectionCard } from "@/components/common"
import { Button, Skeleton } from "@/components/ui"
import { ROUTES } from "@/lib/constants"

const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
})

/** Anonymous summaries contain only public pets and publication metadata. */
export function UserPets({ userId }: { userId: string }) {
  const pets = useQuery({
    queryKey: ["users", "stories", userId],
    queryFn: ({ signal }) => usersApi.stories(userId, signal),
    retry: (count, error) =>
      !(error instanceof ApiError && error.status === 404) && count < 2,
  })
  if (pets.isPending) {
    return (
      <div role="status" aria-label="Загружаем питомцев" className="grid gap-4 sm:grid-cols-2">
        {[0, 1].map((key) => <Skeleton key={key} className="h-64 rounded-2xl" />)}
      </div>
    )
  }
  if (pets.isError) {
    if (pets.error instanceof ApiError && pets.error.status === 404) {
      return <EmptyState icon={UserX} title="Пользователь не найден" />
    }
    return (
      <SectionCard icon={PawPrint} title="Не удалось загрузить питомцев">
        <FormAlert message="Не удалось загрузить истории питомцев. Попробуйте ещё раз." />
        <Button variant="outline" onClick={() => void pets.refetch()}>Повторить</Button>
      </SectionCard>
    )
  }
  if (!pets.data.length) {
    return <EmptyState icon={PawPrint} title="Пока нет усыновлённых питомцев" />
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {pets.data.map((pet) => (
        <li key={pet.caseId}>
          <Link
            href={`${ROUTES.CASE_DETAILS(pet.caseId)}#story`}
            className="flex h-full flex-col gap-3 overflow-hidden rounded-2xl border bg-card p-4 shadow-card outline-none transition-colors hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <CasePhoto src={pet.coverPhotoUrl} alt={pet.caseTitle} />
            <h2 className="text-lg font-bold [overflow-wrap:anywhere]">{pet.caseTitle}</h2>
            <p className="text-sm text-muted-foreground">
              Дома с <time dateTime={pet.approvedAt}>{dateFormat.format(new Date(pet.approvedAt))}</time>
            </p>
            <p>{pet.publishedEntryCount > 0 ? `Записей: ${pet.publishedEntryCount}` : "Пока нет обновлений"}</p>
            {pet.lastPublishedEntryAt && (
              <p className="text-sm text-muted-foreground">
                Последнее обновление: <time dateTime={pet.lastPublishedEntryAt}>
                  {dateFormat.format(new Date(pet.lastPublishedEntryAt))}
                </time>
              </p>
            )}
            <span className="font-semibold text-primary">Смотреть историю</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
