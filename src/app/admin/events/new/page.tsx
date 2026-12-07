import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EventForm } from "@/components/admin/event-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createEvent } from "@/app/admin/actions";

export const metadata = { title: "Tambah Acara" };

export default function NewEventPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" /> Kembali ke daftar acara
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>Tambah acara baru</CardTitle>
        </CardHeader>
        <CardContent>
          <EventForm action={createEvent} submitLabel="Simpan acara" />
        </CardContent>
      </Card>
    </div>
  );
}
