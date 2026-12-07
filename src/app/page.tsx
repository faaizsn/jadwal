import Link from "next/link";
import { ArrowUp, CalendarX2, SearchX } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { ConfigNotice } from "@/components/config-notice";
import { EventCard } from "@/components/schedule/event-card";
import { ScheduleFilters } from "@/components/schedule/schedule-filters";
import { Hero } from "@/components/landing/hero";
import { Features } from "@/components/landing/features";
import { Benefits } from "@/components/landing/benefits";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { getPublicEvents } from "@/lib/data/events";
import { formatWibDate, wibDayKey } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/env";
import type { EventRow } from "@/types/database";

export const metadata = { title: { absolute: "Jadwal Acara | STEKOM Event Schedule" } };

// Jadwal selalu diambil langsung dari database agar perubahan admin tampil segera.
export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").trim();
}

/** Acara yang belum selesai, diurutkan dari yang terdekat. Waktu diambil saat permintaan diproses. */
function getUpcomingEvents(events: EventRow[]): EventRow[] {
  const now = Date.now();
  return events
    .filter((e) => new Date(e.ends_at).getTime() >= now)
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
}

function matches(event: EventRow, query: string): boolean {
  if (!query) return true;
  const needle = query.toLowerCase();
  return [event.title, event.speaker, event.location, event.description]
    .some((field) => field.toLowerCase().includes(needle));
}

export default async function HomePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const q = first(params.q).slice(0, 100);
  const rawDay = first(params.day);
  const day = /^\d{4}-\d{2}-\d{2}$/.test(rawDay) ? rawDay : "";
  const category = first(params.category).slice(0, 50);

  const result = await getPublicEvents();
  const events = result.ok ? result.data : [];
  const upcomingEvents = getUpcomingEvents(events);

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        <Hero
          upcoming={upcomingEvents[0] ?? null}
          upcomingCount={upcomingEvents.length}
          dayCount={new Set(events.map((e) => wibDayKey(e.starts_at))).size}
          categoryCount={new Set(events.map((e) => e.category)).size}
        />

        <Features />
        <Benefits />

        <section id="jadwal" className="scroll-mt-20 border-t bg-accent/30">
          <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-16 sm:px-6 lg:py-20">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Jadwal acara</h2>
              <p className="text-muted-foreground">Gunakan pencarian dan filter untuk menemukan acara yang Anda cari.</p>
            </div>

            {!isSupabaseConfigured() ? <ConfigNotice /> : null}

            {!result.ok && result.reason === "error" ? (
              <Alert variant="destructive">
                <AlertTitle>Jadwal belum dapat dimuat</AlertTitle>
                <AlertDescription>{result.message}</AlertDescription>
              </Alert>
            ) : null}

            {result.ok ? <Schedule events={result.data} q={q} day={day} category={category} /> : null}
          </div>
        </section>
      </main>

      <footer className="border-t bg-background py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} STEKOM · Jadwal acara · Waktu dalam WIB</p>
          <nav aria-label="Tautan footer" className="flex items-center gap-5">
            <Link href="/#fitur" className="hover:text-foreground">Fitur</Link>
            <Link href="/#jadwal" className="hover:text-foreground">Jadwal</Link>
            <Link href="/login" className="hover:text-foreground">Masuk</Link>
            <a href="#top" className="inline-flex items-center gap-1 hover:text-foreground">
              <ArrowUp className="size-4" aria-hidden="true" />
              Ke atas
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function Schedule({ events, q, day, category }: { events: EventRow[]; q: string; day: string; category: string }) {
  const dayOptions = Array.from(new Set(events.map((e) => wibDayKey(e.starts_at)))).map((key) => ({
    value: key,
    label: formatWibDate(`${key}T00:00:00+07:00`),
  }));
  const categories = Array.from(new Set(events.map((e) => e.category))).sort((a, b) => a.localeCompare(b, "id"));

  const filtered = events.filter(
    (e) =>
      matches(e, q) &&
      (!day || wibDayKey(e.starts_at) === day) &&
      (!category || e.category === category),
  );

  const groups = new Map<string, EventRow[]>();
  for (const event of filtered) {
    const key = wibDayKey(event.starts_at);
    groups.set(key, [...(groups.get(key) ?? []), event]);
  }

  return (
    <div className="space-y-8">
      <ScheduleFilters q={q} day={day} category={category} days={dayOptions} categories={categories} />

      {events.length === 0 ? (
        <EmptyState
          icon={<CalendarX2 className="size-10" aria-hidden="true" />}
          title="Belum ada acara terjadwal"
          description="Jadwal akan muncul di sini setelah ditambahkan oleh panitia."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<SearchX className="size-10" aria-hidden="true" />}
          title="Tidak ada acara yang cocok"
          description="Coba ubah kata kunci atau hapus filter yang sedang aktif."
        />
      ) : (
        Array.from(groups.entries()).map(([key, dayEvents]) => (
          <section key={key} aria-labelledby={`day-${key}`} className="space-y-4">
            <h3 id={`day-${key}`} className="text-lg font-semibold">
              {formatWibDate(`${key}T00:00:00+07:00`)}
              <span className="ml-2 text-sm font-normal text-muted-foreground">({dayEvents.length} acara)</span>
            </h3>
            <div className="grid gap-4">
              {dayEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

function EmptyState({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <div className="text-muted-foreground">{icon}</div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
    </Card>
  );
}
