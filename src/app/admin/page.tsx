import Link from "next/link";
import { CalendarPlus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DeleteEventButton } from "@/components/admin/delete-event-button";
import { ConfigNotice } from "@/components/config-notice";
import { getPublicEvents } from "@/lib/data/events";
import { formatWibDateTime } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata = { title: "Kelola Acara" };

export default async function AdminPage() {
  const result = await getPublicEvents();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kelola Acara</h1>
          <p className="text-sm text-muted-foreground">Tambah, ubah, atau hapus jadwal acara.</p>
        </div>
        <Button asChild>
          <Link href="/admin/events/new">
            <CalendarPlus aria-hidden="true" />
            Tambah acara
          </Link>
        </Button>
      </div>

      {!isSupabaseConfigured() ? <ConfigNotice /> : null}

      {!result.ok ? (
        <Alert variant="destructive">
          <AlertTitle>Data tidak dapat dimuat</AlertTitle>
          <AlertDescription>{result.message}</AlertDescription>
        </Alert>
      ) : result.data.length === 0 ? (
        <Card className="px-6 py-14 text-center">
          <p className="font-medium">Belum ada acara.</p>
          <p className="mt-1 text-sm text-muted-foreground">Mulai dengan menambahkan acara pertama.</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y">
            {result.data.map((event) => (
              <li key={event.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <p className="truncate font-medium">{event.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatWibDateTime(event.starts_at)} · {event.location}
                  </p>
                  <Badge variant="outline">{event.category}</Badge>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/admin/events/${event.id}/edit`}>
                      <Pencil aria-hidden="true" />
                      <span className="sr-only sm:not-sr-only">Ubah</span>
                      <span className="sr-only">acara {event.title}</span>
                    </Link>
                  </Button>
                  <DeleteEventButton eventId={event.id} title={event.title} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
