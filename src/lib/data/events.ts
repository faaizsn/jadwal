import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { EventRow } from "@/types/database";

export type DataResult<T> =
  | { ok: true; data: T }
  | { ok: false; reason: "not_configured" | "error"; message: string };

const NOT_CONFIGURED_MESSAGE =
  "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY.";

export async function getPublicEvents(): Promise<DataResult<EventRow[]>> {
  if (!isSupabaseConfigured()) {
    return { ok: false, reason: "not_configured", message: NOT_CONFIGURED_MESSAGE };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("starts_at", { ascending: true });

    if (error) {
      console.error("[getPublicEvents]", error.message);
      return { ok: false, reason: "error", message: "Jadwal tidak dapat dimuat. Coba lagi beberapa saat." };
    }
    return { ok: true, data: data ?? [] };
  } catch (err) {
    console.error("[getPublicEvents]", err);
    return { ok: false, reason: "error", message: "Terjadi kendala saat menghubungi server." };
  }
}

export async function getEventById(id: string): Promise<DataResult<EventRow | null>> {
  if (!isSupabaseConfigured()) {
    return { ok: false, reason: "not_configured", message: NOT_CONFIGURED_MESSAGE };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("[getEventById]", error.message);
      return { ok: false, reason: "error", message: "Acara tidak dapat dimuat." };
    }
    return { ok: true, data: data ?? null };
  } catch (err) {
    console.error("[getEventById]", err);
    return { ok: false, reason: "error", message: "Terjadi kendala saat menghubungi server." };
  }
}
