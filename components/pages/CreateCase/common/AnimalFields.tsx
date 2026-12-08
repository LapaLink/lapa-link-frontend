"use client"

import { Cat, Dog, Mars, Venus, CircleHelp } from "lucide-react"
import { FormField, CaseAgeField } from "@/components/common"
import { FieldGroup, SelectGroup, SelectItem } from "@/components/ui"
import { CaseTextField } from "./CaseTextField"
import { CaseSelectField } from "./CaseSelectField"

export function AnimalFields() {
  return (
    <FieldGroup>
      <div className="create-case-animal-options grid grid-cols-2 gap-3 sm:gap-4">
        <CaseSelectField
          name="animalType"
          label="Кого нашли?"
          placeholder="Выберите животное"
        >
          <SelectGroup>
            <SelectItem value="CAT"><Cat aria-hidden className="size-5" /> Кошку</SelectItem>
            <SelectItem value="DOG"><Dog aria-hidden className="size-5" /> Собаку</SelectItem>
          </SelectGroup>
        </CaseSelectField>
        <CaseSelectField name="sex" label="Пол" placeholder="Выберите пол">
          <SelectGroup>
            <SelectItem value="UNKNOWN"><CircleHelp aria-hidden className="size-5" /> Неизвестно</SelectItem>
            <SelectItem value="MALE"><Mars aria-hidden className="size-5" /> Самец</SelectItem>
            <SelectItem value="FEMALE"><Venus aria-hidden className="size-5" /> Самка</SelectItem>
          </SelectGroup>
        </CaseSelectField>
      </div>
      <FormField
        name="title"
        label="Заголовок"
        placeholder="Например, найден рыжий кот у метро"
        maxLength={150}
        required
      />
    </FieldGroup>
  )
}

export function AnimalDetailsFields() {
  return (
    <FieldGroup>
      <CaseTextField
        name="description"
        label="Что произошло?"
        placeholder="Расскажите, где нашли животное и что о нём известно"
        maxLength={2000}
      />
      <CaseAgeField />
      <CaseTextField
        name="condition"
        label="Состояние животного"
        placeholder="Например, напуган, хромает или выглядит здоровым"
        maxLength={500}
      />
    </FieldGroup>
  )
}
