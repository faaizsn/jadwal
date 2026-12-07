import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { EventForm } from "@/components/admin/event-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getEventById } from "@/lib/data/events";
import { updateEvent } from "@/app/admin/actions";

export const metadata = { title: "Ubah Acara" };

const uuidSchema = z.uuid();

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) notFound();

  const result = await getEventById(parsedId.data);

  if (!result.ok) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Acara tidak dapat dimuat</AlertTitle>
        <AlertDescription>{result.message}</AlertDescription>
      </Alert>
    );
  }
  if (!result.data) notFound();

  const event = result.data;
  const boundUpdate = updateEvent.bind(null, event.id);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" /> Kembali ke daftar acara
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>Ubah acara</CardTitle>
        </CardHeader>
        <CardContent>
          <EventForm action={boundUpdate} event={event} submitLabel="Simpan perubahan" />
        </CardContent>
      </Card>
    </div>
  );
}
