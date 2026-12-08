"use client"

import { Camera, HandHeart, House, PawPrint, ShoppingBasket, Truck } from "lucide-react"
import { useFormContext, useWatch } from "react-hook-form"
import { useNeedTypes } from "@/hooks"
import { getDictionaryName } from "@/lib/dictionaries"
import { FormAlert, Loader } from "@/components/common"
import {
  Button,
  Checkbox,
  Field,
  FieldLabel,
  FieldError,
  FieldDescription,
  FieldSet,
  FieldLegend,
} from "@/components/ui"
import type { DictionaryLocale } from "@/types"
import type { CreateCaseValues } from "../schemas"

const needIcons: Record<string, typeof PawPrint> = {
  ADOPTION: House,
  FIELD_HELP: HandHeart,
  FOOD: ShoppingBasket,
  FOSTER: House,
  PHOTO: Camera,
  TRANSPORT: Truck,
}

export function NeedTypesField({ locale }: { locale: DictionaryLocale }) {
  const types = useNeedTypes()
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext<CreateCaseValues>()
  const selected = useWatch({ control, name: "needTypes" })
  return (
    <FieldSet>
      <FieldLegend>Какая помощь нужна?</FieldLegend>
      <FieldDescription>
        Выберите один или несколько вариантов. Если пока не знаете, можно ничего
        не выбирать.
      </FieldDescription>
      {types.isPending && <Loader label="Загружаем виды помощи…" />}
      {types.isError && (
        <div className="flex flex-col gap-3">
          <FormAlert message={types.error.message} />
          <Button
            type="button"
            variant="outline"
            onClick={() => void types.refetch()}
          >
            Загрузить виды помощи ещё раз
          </Button>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        {types.data
          ?.filter((type) => type.active)
          .map((type) => {
            const Icon = needIcons[type.code] ?? HandHeart
            return (
              <Field
                key={type.code}
                orientation="horizontal"
                className="create-case-need relative min-h-24 rounded-2xl border p-3 transition-colors has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary has-[[data-state=checked]]:text-primary-foreground hover:border-primary/50 sm:p-4"
              >
                <Checkbox
                  className="peer sr-only"
                  id={`need-${type.code}`}
                  checked={selected.includes(type.code)}
                  onCheckedChange={(checked) =>
                    setValue(
                      "needTypes",
                      checked
                        ? [...selected, type.code]
                        : selected.filter((code) => code !== type.code),
                      { shouldDirty: true, shouldValidate: true },
                    )
                  }
                />
                <FieldLabel
                  htmlFor={`need-${type.code}`}
                  className="flex w-full cursor-pointer items-center gap-3 text-sm after:absolute after:inset-0 sm:text-base"
                >
                  <Icon aria-hidden className="size-8 shrink-0" strokeWidth={1.5} />
                  {getDictionaryName([type], type.code, locale)}
                </FieldLabel>
              </Field>
            )
          })}
      </div>
      {types.data?.length === 0 && (
        <FieldDescription>Сейчас нет доступных видов помощи.</FieldDescription>
      )}
      <FieldError>{errors.needTypes?.message}</FieldError>
    </FieldSet>
  )
}
