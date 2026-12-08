"use client"

import dynamic from "next/dynamic"
import { useFormContext, useWatch } from "react-hook-form"
import { CaseCityField } from "@/components/common"
import { Skeleton } from "@/components/ui"
import type { DictionaryLocale } from "@/types"
import type { CreateCaseValues } from "../schemas"

const LocationMap = dynamic(() => import("../../Account/common/HomeAreaMap"), {
  ssr: false,
  loading: () => <Skeleton className="h-64 rounded-2xl sm:h-72" />,
})

export function CityField({ locale }: { locale: DictionaryLocale }) {
  const { control, setValue, formState } = useFormContext<CreateCaseValues>()
  const [latitude, longitude] = useWatch({ control, name: ["latitude", "longitude"] })
  const lat = Number(latitude?.replace(",", "."))
  const lng = Number(longitude?.replace(",", "."))
  const point = latitude?.trim() && longitude?.trim() &&
    Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
    ? { latitude: lat, longitude: lng }
    : null

  return (
    <div className="flex flex-col gap-5">
      <CaseCityField locale={locale} withCoordinates />
      <div className="flex flex-col gap-2">
        <LocationMap
          point={point}
          city={null}
          onPick={(next) => {
            if (formState.isSubmitting) return
            setValue("latitude", next.latitude.toFixed(6), { shouldDirty: true, shouldValidate: true })
            setValue("longitude", next.longitude.toFixed(6), { shouldDirty: true, shouldValidate: true })
          }}
        />
        <p className="text-sm text-muted-foreground">
          Нажмите на карту, чтобы уточнить место находки. Также можно ввести координаты выше.
        </p>
      </div>
    </div>
  )
}
