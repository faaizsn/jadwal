"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ActionState, FormFieldErrors } from "@/lib/action-state";
import { idleState } from "@/lib/action-state";
import type { EventRow } from "@/types/database";
import { toWibLocalInput } from "@/lib/validations/event";

type Props = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  event?: EventRow;
  submitLabel: string;
};

export function EventForm({ action, event, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, idleState);
  const errors: FormFieldErrors = state.status === "error" ? state.fieldErrors ?? {} : {};

  const fieldError = (name: string) =>
    errors[name]?.[0] ? (
      <p className="text-xs text-destructive" id={`${name}-error`}>
        {errors[name]?.[0]}
      </p>
    ) : null;

  return (
    <form action={formAction} className="space-y-6" noValidate>
      {state.status === "error" && !Object.keys(errors).length ? (
        <Alert variant="destructive">
          <AlertTitle>Gagal menyimpan</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}
      {state.status === "error" && Object.keys(errors).length ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}
      {state.status === "success" ? (
        <Alert variant="success">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="title">Judul acara *</Label>
          <Input
            id="title"
            name="title"
            required
            maxLength={150}
            defaultValue={event?.title ?? ""}
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? "title-error" : undefined}
          />
          {fieldError("title")}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="starts_at">Mulai (WIB) *</Label>
          <Input
            id="starts_at"
            name="starts_at"
            type="datetime-local"
            required
            defaultValue={event ? toWibLocalInput(event.starts_at) : ""}
            aria-invalid={!!errors.starts_at}
            aria-describedby={errors.starts_at ? "starts_at-error" : undefined}
          />
          {fieldError("starts_at")}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ends_at">Selesai (WIB) *</Label>
          <Input
            id="ends_at"
            name="ends_at"
            type="datetime-local"
            required
            defaultValue={event ? toWibLocalInput(event.ends_at) : ""}
            aria-invalid={!!errors.ends_at}
            aria-describedby={errors.ends_at ? "ends_at-error" : undefined}
          />
          {fieldError("ends_at")}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="location">Lokasi *</Label>
          <Input
            id="location"
            name="location"
            required
            maxLength={150}
            defaultValue={event?.location ?? ""}
            aria-invalid={!!errors.location}
          />
          {fieldError("location")}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="category">Kategori *</Label>
          <Input
            id="category"
            name="category"
            required
            maxLength={50}
            defaultValue={event?.category ?? "Umum"}
            aria-invalid={!!errors.category}
          />
          {fieldError("category")}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="speaker">Pembicara</Label>
          <Input id="speaker" name="speaker" maxLength={120} defaultValue={event?.speaker ?? ""} />
          {fieldError("speaker")}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="description">Deskripsi</Label>
          <Textarea
            id="description"
            name="description"
            maxLength={2000}
            defaultValue={event?.description ?? ""}
            aria-invalid={!!errors.description}
          />
          {fieldError("description")}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
        <Button asChild variant="outline">
          <Link href="/admin">Batal</Link>
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
          {pending ? "Menyimpan..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
