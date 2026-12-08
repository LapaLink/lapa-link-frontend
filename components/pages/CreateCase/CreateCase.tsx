"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ArrowLeft, ArrowRight, Camera, ClipboardList, HandHeart, Heart, MapPin, PawPrint, Save } from "lucide-react"
import { cn } from "cn"
import { useAuth, useCities, useNeedTypes } from "@/hooks"
import { ROUTES } from "@/lib/constants"
import { resolveDictionaryLocale } from "@/lib/dictionaries"
import {
  Form,
  FormAlert,
  LoadingButton,
  RequireAuth,
} from "@/components/common"
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui"
import { useCreateCase } from "./hooks/useCreateCase"
import { CREATE_CASE_STEPS, firstInvalidStep } from "./steps"
import {
  AnimalDetailsFields,
  AnimalFields,
  CityField,
  PhotosField,
  NeedTypesField,
  PublicationResult,
} from "./common"

// One icon per entry of CREATE_CASE_STEPS, in the same order.
const stepIcons = [PawPrint, ClipboardList, Camera, MapPin, HandHeart]

export function CreateCase() {
  return (
    <RequireAuth guestMessage="Войдите, чтобы подать объявление о найденном животном. Так откликнувшиеся смогут связаться именно с вами.">
      <CreateCaseContent />
    </RequireAuth>
  )
}

function CreateCaseContent() {
  const { user } = useAuth()
  const cities = useCities()
  const types = useNeedTypes()
  const locale = resolveDictionaryLocale(user?.locale)
  const publication = useCreateCase()
  const { form, busy } = publication
  const [step, setStep] = useState(0)
  const stepHeading = useRef<HTMLHeadingElement>(null)
  const current = CREATE_CASE_STEPS[step]
  const StepIcon = stepIcons[step]
  const lastStep = step === CREATE_CASE_STEPS.length - 1
  const router = useRouter()
  const draftSaved = publication.savedAsDraft && publication.finished

  // A saved draft is found in "Мои объявления → Черновики".
  useEffect(() => {
    if (!draftSaved) return
    toast.success("Черновик сохранён. Его видите только вы.")
    router.replace(`${ROUTES.MY_CASES}#drafts`)
  }, [draftSaved, router])

  function goTo(index: number) {
    setStep(index)
    window.scrollTo({ top: 0 })
    requestAnimationFrame(() => stepHeading.current?.focus())
  }

  async function goNext() {
    if (await form.trigger(current.fields, { shouldFocus: true }))
      goTo(step + 1)
  }

  function showFirstError() {
    const index = firstInvalidStep((field) => form.getFieldState(field).invalid)
    if (index !== -1 && index !== step) goTo(index)
  }

  return (
    <section className="create-case-wizard mx-auto flex w-full min-w-0 max-w-2xl flex-col gap-6 py-2 sm:gap-8 sm:py-5">
      {draftSaved ? null : publication.created ? (
        <PublicationResult
          animalCase={publication.created}
          cities={cities.data}
          types={types.data}
          locale={locale}
          pendingTypes={publication.pendingTypes}
          finished={publication.finished}
          busy={busy}
          error={publication.publicationError}
          onRetry={() => void publication.submit(null)}
          onCreateAnother={() => {
            publication.startAgain()
            setStep(0)
          }}
          onSkipType={publication.skipType}
        />
      ) : (
        <>
          <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4 px-2">
            <p className="flex items-center gap-2 text-base font-bold text-primary sm:text-lg" aria-live="polite">
              <PawPrint aria-hidden className="size-6" />
              Шаг {step + 1} из {CREATE_CASE_STEPS.length}
            </p>
            <div
              role="progressbar"
              aria-label="Создание объявления"
              aria-valuemin={1}
              aria-valuemax={CREATE_CASE_STEPS.length}
              aria-valuenow={step + 1}
              aria-valuetext={`${current.title}: шаг ${step + 1} из ${CREATE_CASE_STEPS.length}`}
              className="flex w-full gap-2"
            >
              {CREATE_CASE_STEPS.map((item, index) => (
                <span key={item.title} className={cn("h-2.5 flex-1 rounded-full transition-colors sm:h-3", index <= step ? "bg-primary" : "bg-muted")} />
              ))}
            </div>
          </div>
          <Form
            form={form}
            busy={busy}
            onSubmit={async (values) => {
              await publication.submit(values)
              showFirstError()
            }}
            onInvalid={showFirstError}
            onKeyDown={(event) => {
              // Enter in a text input moves to the next step instead of publishing.
              if (
                event.key === "Enter" &&
                !lastStep &&
                !event.defaultPrevented &&
                event.target instanceof HTMLInputElement
              ) {
                event.preventDefault()
                void goNext()
              }
            }}
          >
            <fieldset disabled={busy} className="flex min-w-0 flex-col gap-6">
              <Card className="rounded-[2rem] border-0 shadow-card sm:rounded-[2.5rem]">
                <CardHeader className="justify-items-center gap-4 pt-3 text-center sm:gap-5 sm:pt-4">
                  <span className="flex size-20 items-center justify-center rounded-full bg-primary-soft text-primary sm:size-24">
                    <StepIcon aria-hidden className="size-10 sm:size-12" strokeWidth={1.8} />
                  </span>
                  <CardTitle>
                    <h1
                      ref={stepHeading}
                      tabIndex={-1}
                      className="text-3xl font-extrabold tracking-tight text-primary outline-none sm:text-4xl"
                    >
                      {current.title}
                    </h1>
                  </CardTitle>
                  <CardDescription>{current.description}</CardDescription>
                </CardHeader>
                <CardContent className="pb-3 sm:pb-4">
                  {step === 0 && <AnimalFields />}
                  {step === 1 && <AnimalDetailsFields />}
                  {step === 2 && <PhotosField />}
                  {step === 3 && <CityField locale={locale} />}
                  {step === 4 && <NeedTypesField locale={locale} />}
                </CardContent>
              </Card>
              <FormAlert message={form.formState.errors.root?.message} />
              <div className="flex flex-wrap gap-3">
                {step > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="min-w-0 flex-1 rounded-2xl px-4"
                    onClick={() => goTo(step - 1)}
                  >
                    <ArrowLeft data-icon="inline-start" />
                    Назад
                  </Button>
                )}
                {lastStep && (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    // Its own row on phones, between the two on wider screens.
                    className="order-last w-full rounded-2xl sm:order-none sm:w-auto"
                    disabled={busy || !!form.formState.errors.photos}
                    onClick={() =>
                      void form.handleSubmit(async (values) => {
                        await publication.submit(values, { draft: true })
                        showFirstError()
                      }, showFirstError)()
                    }
                  >
                    <Save data-icon="inline-start" />
                    Сохранить черновик
                  </Button>
                )}
                {lastStep ? (
                  <LoadingButton
                    type="submit"
                    size="lg"
                    className="min-w-0 flex-1 rounded-2xl px-4"
                    loading={busy}
                    loadingText="Публикуем…"
                    disabled={!!form.formState.errors.photos}
                  >
                    Опубликовать
                    <Heart data-icon="inline-end" />
                  </LoadingButton>
                ) : (
                  <Button
                    type="button"
                    size="lg"
                    className="min-w-0 flex-1 rounded-2xl px-4"
                    disabled={!!form.formState.errors.photos}
                    onClick={() => void goNext()}
                  >
                    Далее
                    <ArrowRight data-icon="inline-end" />
                  </Button>
                )}
              </div>
            </fieldset>
          </Form>
          <p className="flex items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            <Heart aria-hidden className="size-5 fill-primary-soft text-primary" />
            Спасибо, что помогаете животным!
          </p>
        </>
      )}
    </section>
  )
}
