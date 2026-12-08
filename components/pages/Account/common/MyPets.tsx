"use client"

import Link from "next/link"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { PawPrint } from "lucide-react"
import { adoptionApi, getErrorMessage } from "@/api"
import {
  CasePhoto,
  EmptyState,
  FormAlert,
  ListPagination,
  SectionCard,
} from "@/components/common"
import { Button, Skeleton } from "@/components/ui"
import { useAuth } from "@/hooks"
import { ROUTES } from "@/lib/constants"
import { MY_ADOPTIONS_KEY } from "../../Cases/Adoption"
import { MyStory } from "../../MyAdoptions/MyStory"

const PAGE_SIZE = 12

/** Pets come from the current user's approved applications, never authored cases. */
export function MyPets() {
  const { user } = useAuth()
  const [page, setPage] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const requests = useQuery({
    queryKey: [...MY_ADOPTIONS_KEY, "pets", page],
    queryFn: ({ signal }) => adoptionApi.my("APPROVED", page, PAGE_SIZE, signal),
  })

  if (requests.isPending) return <Skeleton className="h-48 rounded-2xl" />
  if (requests.isError) {
    return (
      <SectionCard icon={PawPrint} title="Мои питомцы">
        <FormAlert message={getErrorMessage(requests.error, "Не удалось загрузить питомцев.")} />
        <Button variant="outline" onClick={() => void requests.refetch()}>
          Повторить
        </Button>
      </SectionCard>
    )
  }
  if (!requests.data.content.length) {
    return (
      <EmptyState
        icon={PawPrint}
        title="Здесь появятся ваши питомцы"
        description="После одобрения заявки на усыновление вы сможете вести историю питомца. Опубликованные фото будут видны другим пользователям."
      >
        <Button asChild variant="outline">
          <Link href={ROUTES.MY_ADOPTIONS}>Мои заявки на дом</Link>
        </Button>
      </EmptyState>
    )
  }

  const selected = requests.data.content.find((item) => item.id === selectedId)
  return (
    <div className="flex flex-col gap-5">
      {user && (
        <Button asChild variant="outline" className="self-start">
          <Link href={`${ROUTES.USER(user.id)}#pets`}>Посмотреть публичную вкладку</Link>
        </Button>
      )}
      <p className="text-sm text-muted-foreground">
        Делитесь фотографиями питомца дома. Другие пользователи увидят записи
        после проверки; причины отклонения и записи на проверке доступны только вам.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {requests.data.content.map((item) => (
          <li key={item.id}>
            <SectionCard icon={PawPrint} title={item.animalCase.title} fullWidthBody>
              <div className="flex flex-col gap-3">
                <CasePhoto src={item.animalCase.photoUrl} alt={item.animalCase.title} />
                <Button
                  variant={selected?.id === item.id ? "default" : "outline"}
                  aria-expanded={selected?.id === item.id}
                  aria-controls={selected?.id === item.id ? "pet-story" : undefined}
                  onClick={() => setSelectedId(selected?.id === item.id ? null : item.id)}
                >
                  {selected?.id === item.id ? "Свернуть историю" : "История и фото"}
                </Button>
                <Button asChild variant="ghost">
                  <Link href={ROUTES.CASE_DETAILS(item.animalCase.id)}>Объявление питомца</Link>
                </Button>
              </div>
            </SectionCard>
          </li>
        ))}
      </ul>
      <ListPagination
        label="Страницы питомцев"
        page={page}
        totalPages={requests.data.totalPages}
        busy={requests.isFetching}
        onPageChange={(next) => {
          setPage(next)
          setSelectedId(null)
        }}
      />
      {selected && (
        <section id="pet-story" aria-label={`История: ${selected.animalCase.title}`}>
          <SectionCard icon={PawPrint} title="История питомца" fullWidthBody>
            <MyStory key={selected.id} requestId={selected.id} approved={selected.status === "APPROVED"} />
          </SectionCard>
        </section>
      )}
    </div>
  )
}
