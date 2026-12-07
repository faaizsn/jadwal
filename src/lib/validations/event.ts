import { z } from "zod";

/** Format nilai dari <input type="datetime-local">, misal "2026-12-07T09:30". */
const localDateTime = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Format tanggal dan waktu tidak valid.");

export const eventFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Judul wajib diisi.")
      .max(150, "Judul maksimal 150 karakter."),
    description: z
      .string()
      .trim()
      .max(2000, "Deskripsi maksimal 2000 karakter.")
      .default(""),
    speaker: z
      .string()
      .trim()
      .max(120, "Nama pembicara maksimal 120 karakter.")
      .default(""),
    location: z
      .string()
      .trim()
      .min(1, "Lokasi wajib diisi.")
      .max(150, "Lokasi maksimal 150 karakter."),
    category: z
      .string()
      .trim()
      .min(1, "Kategori wajib diisi.")
      .max(50, "Kategori maksimal 50 karakter.")
      .default("Umum"),
    starts_at: localDateTime,
    ends_at: localDateTime,
  })
  .superRefine((value, ctx) => {
    // Waktu form diinterpretasikan sebagai WIB (Asia/Jakarta, UTC+07:00).
    const start = new Date(`${value.starts_at}:00+07:00`).getTime();
    const end = new Date(`${value.ends_at}:00+07:00`).getTime();

    if (Number.isNaN(start) || Number.isNaN(end)) {
      ctx.addIssue({ code: "custom", message: "Tanggal tidak valid.", path: ["starts_at"] });
      return;
    }
    if (end <= start) {
      ctx.addIssue({
        code: "custom",
        message: "Waktu selesai harus setelah waktu mulai.",
        path: ["ends_at"],
      });
    }
  });

export type EventFormInput = z.input<typeof eventFormSchema>;
export type EventFormValues = z.output<typeof eventFormSchema>;

/** Mengubah nilai form menjadi timestamp ISO (UTC) untuk disimpan. */
export function toIsoFromWib(local: string): string {
  return new Date(`${local}:00+07:00`).toISOString();
}

/** Mengubah timestamp ISO menjadi nilai untuk <input type="datetime-local"> dalam WIB. */
export function toWibLocalInput(iso: string): string {
  const date = new Date(iso);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}
