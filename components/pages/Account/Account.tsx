"use client"

import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type ComponentType,
} from "react"
import { cn } from "cn"
import {
  Award,
  Bell,
  Flag,
  Globe,
  HeartHandshake,
  KeyRound,
  LayoutGrid,
  Mail,
  PawPrint,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react"
import { useAuth, useTransientNotice } from "@/hooks"
import type { CurrentUser } from "@/types"
import { RequireAuth, SectionCard, StatusBadge } from "@/components/common"
import {
  Card,
  CardContent,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui"
import {
  AccountSkeleton,
  AvatarEditor,
  DeleteAccountAction,
  EmailChangeCard,
  HelpOffersCard,
  HomeAreaCard,
  LanguageCard,
  LanguagePicker,
  NotificationSettings,
  NotificationsCard,
  PasswordChangeAction,
  PersonalChatCard,
  PhoneCard,
  ProfileEditForm,
  ProfileSummaryCard,
} from "./common"
import { MyPets } from "./common/MyPets"
import { MyComplaints } from "./common/MyComplaints"
import { UserRating } from "../UserProfile/UserRating"
import { MyBadges } from "./common/MyBadges"
import { SettingRow } from "./common/SettingRow"

type SectionId =
  | "overview"
  | "pets"
  | "personal"
  | "notifications"
  | "help"
  | "badges"
  | "complaints"
  | "security"

const sections: Array<{
  id: SectionId
  label: string
  icon: ComponentType<{ className?: string }>
  title: string
  description: string
}> = [
  {
    id: "overview",
    label: "Обзор",
    icon: LayoutGrid,
    title: "Мой профиль",
    description: "Управляйте аккаунтом и настройками помощи животным.",
  },
  {
    id: "pets",
    label: "Мои питомцы",
    icon: PawPrint,
    title: "Мои питомцы",
    description: "Жизнь питомцев дома: фотографии, важные этапы и ваши истории.",
  },
  {
    id: "personal",
    label: "Личные данные",
    icon: UserRound,
    title: "Личные данные",
    description: "Имя, город, фото и контакты, которые видят другие.",
  },
  {
    id: "notifications",
    label: "Уведомления",
    icon: Bell,
    title: "Уведомления",
    description: "Где и о чём вам сообщать.",
  },
  {
    id: "help",
    label: "Моя помощь",
    icon: HeartHandshake,
    title: "Моя помощь",
    description:
      "Чем и где вы готовы помочь — по этим настройкам подбираем объявления в «Подходит мне».",
  },
  {
    id: "badges",
    label: "Мои значки",
    icon: Award,
    title: "Мои значки",
    description: "Ваши достижения и прогресс к следующим значкам.",
  },
  {
    id: "complaints",
    label: "Мои жалобы",
    icon: Flag,
    title: "Мои жалобы",
    description:
      "Жалобы на объявления, пользователей и переписку и что решил модератор.",
  },
  {
    id: "security",
    label: "Безопасность",
    icon: ShieldCheck,
    title: "Безопасность",
    description: "Пароль, язык аккаунта и его удаление.",
  },
]

// Anchors linked from other places open the section that holds them.
const anchorSections: Record<string, SectionId> = {
  profile: "personal",
  photo: "personal",
  "help-offers": "help",
  "home-area": "help",
}

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange)
  return () => window.removeEventListener("hashchange", onChange)
}

/** The URL hash without "#": a section id or an anchor inside a section. */
function useHash() {
  return useSyncExternalStore(
    subscribeHash,
    () => decodeURIComponent(window.location.hash.slice(1)),
    () => "",
  )
}

/**
 * Profile sections use a selector on phones and wrapping links on wide screens.
 * The section lives in the URL hash, so links such as
 * `/account#help-offers` open "Моя помощь" and scroll to that block.
 */
export function Account() {
  return (
    <RequireAuth
      fallback={<AccountSkeleton />}
      guestMessage="Войдите, чтобы открыть свой профиль."
    >
      <AccountContent />
    </RequireAuth>
  )
}

function AccountContent() {
  const { user } = useAuth()
  const hash = useHash()
  const current: SectionId =
    sections.find((section) => section.id === hash)?.id ??
    anchorSections[hash] ??
    "overview"
  const section = sections.find((item) => item.id === current)!
  const content = useRef<HTMLDivElement>(null)

  // A nested anchor scrolls to its block; a section switch scrolls back up
  // only when the section top is out of view (the menu is above it on phones).
  useEffect(() => {
    const anchor = !!anchorSections[hash]
    const target = anchor ? document.getElementById(hash) : content.current
    if (target && (anchor || target.getBoundingClientRect().top < 0))
      target.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [hash])

  if (!user) return null
  const open = (id: SectionId) => {
    window.location.hash = id
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl min-w-0 flex-col gap-5 sm:gap-6">
      <AccountMenu current={current} onOpen={open} />
      <div
        ref={content}
        className="flex min-w-0 scroll-mt-24 flex-col gap-5 sm:gap-6"
      >
        <header className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {section.title}
            </h1>
            <p className="text-foreground/70">{section.description}</p>
          </div>
        </header>

        {current === "overview" && (
          <OverviewSection user={user} onOpen={open} />
        )}
        {current === "pets" && <MyPets />}
        {current === "personal" && <PersonalSection user={user} />}
        {current === "notifications" && (
          <div className="flex flex-col gap-5 rounded-2xl border border-foreground/[0.07] bg-card p-5 shadow-card sm:p-6">
            <NotificationSettings user={user} />
          </div>
        )}
        {current === "help" && (
          <>
            <div id="home-area" className="min-w-0 scroll-mt-24">
              <HomeAreaCard user={user} />
            </div>
            <div id="help-offers" className="min-w-0 scroll-mt-24">
              <HelpOffersCard user={user} />
            </div>
          </>
        )}
        {current === "complaints" && <MyComplaints />}
        {current === "badges" && <MyBadges locale={user.locale} />}
        {current === "security" && <SecuritySection user={user} />}
      </div>
    </div>
  )
}

/** Profile sections use one compact selector on phones and wrapping links on wide screens. */
function AccountMenu({
  current,
  onOpen,
}: {
  current: SectionId
  onOpen: (id: SectionId) => void
}) {
  return (
    <nav aria-label="Разделы профиля" className="min-w-0">
      <div className="sm:hidden">
        <Select
          value={current}
          onValueChange={(value) => onOpen(value as SectionId)}
        >
          <SelectTrigger
            aria-label="Раздел профиля"
            className="h-12 w-full bg-card"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {sections.map(({ id, label, icon: Icon }) => (
                <SelectItem key={id} value={id}>
                  <Icon aria-hidden className="size-4" />
                  {label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <ul className="hidden flex-wrap gap-1 rounded-2xl border bg-card p-1.5 sm:flex">
        {sections.map(({ id, label, icon: Icon }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === current ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40",
                id === current
                  ? "bg-primary-soft text-primary"
                  : "text-foreground/75 hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon aria-hidden className="size-4 shrink-0" />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function OverviewSection({
  user,
  onOpen,
}: {
  user: CurrentUser
  onOpen: (id: SectionId) => void
}) {
  return (
    <>
      <ProfileSummaryCard user={user} onEdit={() => onOpen("personal")} />
      <UserRating userId={user.id} />
      <EmailChangeCard
        email={user.email}
        verified={
          user.emailVerifiedAt === undefined
            ? undefined
            : !!user.emailVerifiedAt
        }
        phone={{
          number: user.phone ?? null,
          confirmed: user.phoneConfirmed === true,
        }}
      />
      <NotificationsCard user={user} />
      <HelpOffersCard user={user} />
      <SectionCard icon={Globe} title="Настройки аккаунта" fullWidthBody>
        <div className="divide-y divide-foreground/[0.06]">
          <AccountSettingRows user={user} />
        </div>
      </SectionCard>
    </>
  )
}

/** "Общая информация" with the photo and the form, contacts and language aside. */
function PersonalSection({ user }: { user: CurrentUser }) {
  const [notice, setNotice] = useTransientNotice()
  return (
    <div className="grid items-start gap-5 sm:gap-6 2xl:grid-cols-[minmax(0,1fr)_20rem]">
      <Card className="min-w-0 py-0">
        <CardContent className="flex flex-col gap-0 p-0">
          <h2 className="border-b border-foreground/[0.06] px-5 py-4 text-lg font-bold sm:px-6">
            Общая информация
          </h2>
          <div
            id="photo"
            className="scroll-mt-24 border-b border-foreground/[0.06] px-5 py-5 sm:px-6"
          >
            <AvatarEditor user={user} />
          </div>
          <div
            id="profile"
            className="flex scroll-mt-24 flex-col gap-4 px-5 py-5 sm:px-6"
          >
            <h3 className="text-xs font-bold tracking-wide text-foreground/60 uppercase">
              Основное
            </h3>
            <ProfileEditForm
              // A saved profile restarts the form from the new values.
              key={`${user.displayName}|${user.cityCode}|${user.bio}`}
              user={user}
              layout="page"
              onSaved={() => setNotice("Изменения сохранены")}
              onCancel={() => setNotice("")}
            />
            {notice && (
              <p role="status" className="text-sm text-success-foreground">
                {notice}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
      <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
        <EmailChangeCard
          email={user.email}
          verified={
            user.emailVerifiedAt === undefined
              ? undefined
              : !!user.emailVerifiedAt
          }
        />
        <PhoneCard user={user} />
        <PersonalChatCard user={user} />
        <LanguageCard user={user} />
      </div>
    </div>
  )
}

/** Language, password and deletion as settings lines. */
function AccountSettingRows({ user }: { user: CurrentUser }) {
  return (
    <>
      <SettingRow
        icon={Globe}
        title="Язык"
        description="На нём приходят письма, ошибки и названия городов."
      >
        <LanguagePicker user={user} />
      </SettingRow>
      <SettingRow
        icon={KeyRound}
        title="Пароль"
        description="Используется для входа в аккаунт."
      >
        <PasswordChangeAction className="sm:items-end" />
      </SettingRow>
      <SettingRow
        icon={Trash2}
        title="Опасная зона"
        description="Удаление аккаунта необратимо. Восстановить данные будет нельзя."
        tone="danger"
      >
        <DeleteAccountAction />
      </SettingRow>
    </>
  )
}

function SecuritySection({ user }: { user: CurrentUser }) {
  const verified = !!user.emailVerifiedAt
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-foreground/[0.07] bg-card p-5 shadow-card sm:p-6">
      <div className="flex flex-col gap-2 rounded-2xl bg-muted/70 p-5">
        <ShieldCheck aria-hidden className="size-7 text-primary" />
        <p className="font-bold">Защитите аккаунт</p>
        <p className="max-w-xl text-sm text-foreground/75">
          Используйте уникальный пароль не короче 8 символов и никому не
          сообщайте коды из писем. Подтверждённый email нужен, чтобы
          восстановить доступ.
        </p>
      </div>
      <div className="divide-y divide-foreground/[0.06]">
        <SettingRow
          icon={Mail}
          title="Электронная почта"
          description={
            <span className="flex flex-wrap items-center gap-2">
              <span className="break-all">{user.email}</span>
              {user.emailVerifiedAt !== undefined && (
                <StatusBadge tone={verified ? "success" : "muted"}>
                  {verified ? "Подтверждён" : "Не подтверждён"}
                </StatusBadge>
              )}
            </span>
          }
        >
          <a
            href="#personal"
            className="inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40 sm:min-h-10"
          >
            Изменить
          </a>
        </SettingRow>
        <AccountSettingRows user={user} />
      </div>
    </div>
  )
}
