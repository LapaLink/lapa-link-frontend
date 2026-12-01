import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Heart, PawPrint } from "lucide-react"
import { Button } from "@/components/ui"
import { ROUTES } from "@/lib/constants"

export function CasesBanner() {
  return (
    <section
      aria-label="Помощь животным"
      className="relative isolate grid min-w-0 items-center overflow-hidden rounded-[28px] border border-primary/10 bg-primary-soft/55 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"
    >
      <div className="relative z-10 min-w-0 px-6 py-7 sm:px-8 sm:py-8 lg:px-10">
        <p className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-primary sm:text-sm">
          <PawPrint aria-hidden className="size-4" />
          Добрые дела рядом
        </p>
        <h1 className="max-w-lg text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
          Каждое животное{" "}
          <span className="block text-primary">заслуживает дом</span>
        </h1>
        <p className="mt-3 max-w-sm text-base leading-relaxed text-foreground/70">
          Помогите найти любящего хозяина.
          <br className="hidden sm:block" /> Маленькая забота меняет жизнь.
        </p>
        <Button asChild className="mt-5 min-h-12 rounded-full">
          <Link href={ROUTES.FAQ}>
            Как помочь
            <ArrowRight data-icon="inline-end" />
          </Link>
        </Button>
      </div>
      <div
        aria-hidden="true"
        className="relative hidden h-72 min-w-0 self-end sm:block lg:h-80"
      >
        <div className="absolute right-[8%] bottom-0 h-[88%] w-[82%] rounded-t-full bg-primary/10" />
        <div className="absolute right-[3%] bottom-0 h-[94%] w-[82%] rounded-t-full border border-primary/15" />
        <Heart
          className="absolute top-7 right-[15%] size-7 -rotate-12 fill-primary/10 text-primary/40"
          strokeWidth={1.5}
        />
        <PawPrint
          className="absolute top-20 left-[3%] size-9 -rotate-12 text-primary/20"
          strokeWidth={1.5}
        />
        <Image
          src="/cases-banner-dog-cutout.webp"
          alt=""
          fill
          sizes="(min-width: 1600px) 600px, (min-width: 1024px) 45vw, 50vw"
          className="object-contain object-bottom p-3 pb-0"
        />
      </div>
    </section>
  )
}
