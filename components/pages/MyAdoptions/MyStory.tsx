"use client"

import { useId, useState, type FormEvent } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { ApiError, getErrorMessage, storyApi } from "@/api"
import { FormAlert, StatusBadge } from "@/components/common"
import { Button, Field, FieldGroup, FieldLabel, Input, Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue, Skeleton, Textarea } from "@/components/ui"
import { IMAGE_ACCEPT, imageSchema } from "@/lib/validation"
import { StoryEntry } from "../Cases/PublicStory"

const messages: Record<string, string> = {
  VALIDATION_FAILED: "Проверьте поля формы.",
  INVALID_IMAGE: "Выберите фото в формате JPEG, PNG, GIF или WEBP.",
  IMAGE_TOO_LARGE: "Выберите фото размером до 5 МБ.",
  NOT_STORY_AUTHOR: "История доступна только автору заявки.",
  STORY_CHECKPOINT_NOT_FOUND: "Этап больше недоступен. Обновите страницу.",
  ADOPTION_NOT_APPROVED: "Заявка больше не одобрена. Добавление записей недоступно.",
  STORY_CHECKPOINT_ALREADY_FILLED: "Для этого этапа уже есть запись. Выберите другой этап.",
  STORY_UPDATE_NOT_EDITABLE: "Запись уже опубликована, удалить её нельзя.",
}
function storyError(error: unknown) {
  if (error instanceof ApiError && error.code === "VALIDATION_FAILED" && Object.keys(error.fields).length)
    return Object.values(error.fields).join(" ")
  return error instanceof ApiError && error.code && messages[error.code]
    ? messages[error.code]
    : getErrorMessage(error, "Не удалось сохранить изменения.")
}

/** Private history editor, rendered only inside the current user's account. */
export function MyStory({ requestId, approved }: { requestId: string; approved: boolean }) {
  const client = useQueryClient()
  const id = useId()
  const [checkpoint, setCheckpoint] = useState("free")
  const [caption, setCaption] = useState("")
  const [photo, setPhoto] = useState<File | null>(null)
  const [error, setError] = useState("")
  const [blocked, setBlocked] = useState(false)
  const [fileVersion, setFileVersion] = useState(0)
  const key = ["story", "own", requestId]
  const story = useQuery({ queryKey: key, queryFn: ({ signal }) => storyApi.own(requestId, signal) })
  const refresh = () => client.invalidateQueries({ queryKey: key })
  const handleError = (error: unknown) => {
    setError(storyError(error))
    if (error instanceof ApiError) {
      if (error.code === "ADOPTION_NOT_APPROVED" || error.code === "NOT_STORY_AUTHOR") setBlocked(true)
      if (error.code === "STORY_CHECKPOINT_ALREADY_FILLED" || error.code === "STORY_CHECKPOINT_NOT_FOUND") setCheckpoint("free")
    }
    void refresh()
  }
  const create = useMutation({
    mutationFn: (file: File) => storyApi.create(requestId, { checkpointCode: checkpoint === "free" ? null : checkpoint, caption: caption.trim() || null }, file),
    onSuccess: () => {
      setCaption("")
      setCheckpoint("free")
      setPhoto(null)
      setFileVersion((value) => value + 1)
      setError("")
      toast.success("Фото отправлено на проверку")
      void refresh()
    },
    onError: handleError,
  })
  const remove = useMutation({
    mutationFn: storyApi.remove,
    onSuccess: () => { setError(""); void refresh() },
    onError: handleError,
  })
  const busy = create.isPending || remove.isPending
  const canAdd = approved && !blocked
  function submit(event: FormEvent) {
    event.preventDefault()
    if (!canAdd || busy) return
    if (!photo) { setError("Выберите фото."); return }
    const result = imageSchema.safeParse(photo)
    if (!result.success) { setError(result.error.issues[0].message); return }
    if (caption.length > 1000) { setError("Подпись должна быть не длиннее 1000 символов."); return }
    setError("")
    create.mutate(photo)
  }
  if (story.isPending) return <Skeleton className="h-32" />
  if (story.isError) return <>
    <FormAlert message={storyError(story.error)} />
    <Button variant="outline" onClick={() => void story.refetch()}>Повторить</Button>
  </>
  return <div className="flex flex-col gap-5">
    <h3 className="font-semibold">{story.data.caseTitle}</h3>
    <p className="text-sm text-muted-foreground">
      Дома с <time dateTime={story.data.approvedAt}>{new Date(story.data.approvedAt).toLocaleDateString("ru-RU")}</time>
    </p>
    <ul className="flex flex-col gap-3">
      {story.data.checkpoints.map((step) => <li key={step.code} className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p>{step.completed ? "✓ " : "○ "}{step.name}{step.required && " · обязательный"}</p>
          <p className="text-sm text-muted-foreground">Срок: {new Date(step.dueAt).toLocaleDateString("ru-RU")}</p>
        </div>
        {!step.completed && canAdd && <Button size="sm" variant="outline" disabled={busy} onClick={() => {
          setCheckpoint(step.code)
          document.getElementById(`${id}-photo`)?.focus()
        }}>Добавить фото</Button>}
      </li>)}
    </ul>
    <FormAlert message={error} />
    {canAdd && <form onSubmit={submit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={`${id}-checkpoint`}>Этап</FieldLabel>
          <Select value={checkpoint} onValueChange={setCheckpoint} disabled={busy}>
            <SelectTrigger id={`${id}-checkpoint`}><SelectValue /></SelectTrigger>
            <SelectContent><SelectGroup>
              <SelectItem value="free">Свободная запись</SelectItem>
              {story.data.checkpoints.filter((step) => !step.completed).map((step) => <SelectItem key={step.code} value={step.code}>{step.name}</SelectItem>)}
            </SelectGroup></SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-photo`}>Фото (до 5 МБ)</FieldLabel>
          <Input key={fileVersion} id={`${id}-photo`} type="file" accept={IMAGE_ACCEPT} disabled={busy} onChange={(event) => {
            const file = event.target.files?.[0] ?? null
            setPhoto(file)
            setError(file ? imageSchema.safeParse(file).error?.issues[0].message ?? "" : "")
          }} />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-caption`}>Подпись (необязательно)</FieldLabel>
          <Textarea id={`${id}-caption`} value={caption} maxLength={1000} disabled={busy} onChange={(event) => setCaption(event.target.value)} />
          <p className="text-sm text-muted-foreground">{caption.length}/1000</p>
        </Field>
        <Button type="submit" disabled={busy}>{create.isPending ? "Отправляем…" : "Отправить на проверку"}</Button>
      </FieldGroup>
    </form>}
    <h3 className="font-semibold">Все записи</h3>
    {!story.data.updates.length && <p className="text-muted-foreground">Пока нет записей. Добавьте первое фото питомца дома.</p>}
    <ol className="flex flex-col gap-5">
      {[...story.data.updates].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)).map((entry) => <li key={entry.id} className="flex flex-col items-start gap-2">
        <StoryEntry entry={entry} />
        <StatusBadge tone={entry.status === "PUBLISHED" ? "success" : entry.status === "REJECTED" ? "danger" : "muted"}>
          {{ PUBLISHED: "Опубликовано", PENDING_REVIEW: "На проверке", REJECTED: "Отклонено" }[entry.status]}
        </StatusBadge>
        {entry.status === "REJECTED" && entry.rejectionReason && <p className="text-sm text-destructive [overflow-wrap:anywhere]">{entry.rejectionReason}</p>}
        {entry.status !== "PUBLISHED" && <Button variant="outline" size="sm" disabled={busy} onClick={() => remove.mutate(entry.id)}>Удалить</Button>}
      </li>)}
    </ol>
  </div>
}
