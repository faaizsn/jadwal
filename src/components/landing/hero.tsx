import Link from "next/link";
import { ArrowDown, ArrowRight, CalendarDays, Globe, Layers, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatWibDateTime, wibDayKey } from "@/lib/format";
import type { EventRow } from "@/types/database";

type Props = {
  upcoming: EventRow | null;
  upcomingCount: number;
  dayCount: number;
  categoryCount: number;
};

export function Hero({ upcoming, upcomingCount, dayCount, categoryCount }: Props) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-background to-accent/40">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div className="space-y-7">
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            <Globe className="size-3.5 text-primary" aria-hidden="true" />
            Zona waktu WIB (Asia/Jakarta)
          </span>

          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Jadwal acara STEKOM dalam satu tempat.
          </h1>

          <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">
            Lihat agenda, waktu, dan lokasi setiap kegiatan kampus. Cari acara favorit dan atur kehadiran Anda dengan mudah.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 rounded-lg px-6">
              <a href="#jadwal">
                <ArrowDown aria-hidden="true" />
                Lihat jadwal
              </a>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-12 rounded-lg px-6">
              <Link href="/login">Masuk akun</Link>
            </Button>
          </div>

          <dl className="flex flex-wrap gap-x-8 gap-y-4 pt-4">
            <Stat value={upcomingCount} label="Acara mendatang" />
            <Stat value={dayCount} label="Hari kegiatan" />
            <Stat value={categoryCount} label="Kategori" />
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-primary/15 blur-3xl" aria-hidden="true" />

          <div className="rounded-2xl border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                <CalendarDays className="size-4" aria-hidden="true" />
                Acara berikutnya
              </span>
              {upcoming ? (
                <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">
                  {upcoming.category}
                </span>
              ) : null}
            </div>

            {upcoming ? (
              <Link
                href={`/?day=${wibDayKey(upcoming.starts_at)}#jadwal`}
                aria-label={`Lihat jadwal untuk ${upcoming.title}`}
                className="mt-5 block space-y-4 rounded-lg transition-colors hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <h2 className="text-xl font-bold leading-snug">{upcoming.title}</h2>
                <p className="text-sm text-muted-foreground">{formatWibDateTime(upcoming.starts_at)}</p>
                <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="size-4" aria-hidden="true" />
                  {upcoming.location}
                </p>
                <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                  Lihat di jadwal
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </Link>
            ) : (
              <p className="mt-5 text-sm text-muted-foreground">
                Belum ada acara yang akan datang. Jadwal akan tampil di sini setelah ditambahkan.
              </p>
            )}
          </div>

          <div className="absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-xl border bg-card px-4 py-3 shadow-lg sm:flex">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Layers className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold">{categoryCount} kategori</p>
              <p className="text-xs text-muted-foreground">Sesuai minat Anda</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="border-l-2 border-primary/30 pl-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-2xl font-bold tabular-nums">{value}</dd>
    </div>
  );
}
