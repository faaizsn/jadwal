"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireSuperAdmin } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import type { ActionState } from "@/lib/action-state";
import {
  eventFormSchema,
  toIsoFromWib,
  type EventFormValues,
} from "@/lib/validations/event";
import type { Database } from "@/types/database";

type EventInsert = Database["public"]["Tables"]["events"]["Insert"];

function readForm(formData: FormData) {
  return {
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    speaker: formData.get("speaker") ?? "",
    location: formData.get("location"),
    category: formData.get("category") ?? "",
    starts_at: formData.get("starts_at"),
    ends_at: formData.get("ends_at"),
  };
}

function toFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
  }
  return fieldErrors;
}

function toRow(values: EventFormValues, userId: string): EventInsert {
  return {
    title: values.title,
    description: values.description,
    speaker: values.speaker,
    location: values.location,
    category: values.category,
    starts_at: toIsoFromWib(values.starts_at),
    ends_at: toIsoFromWib(values.ends_at),
    created_by: userId,
  };
}

export async function createEvent(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Supabase belum dikonfigurasi." };
  }

  const auth = await requireSuperAdmin();
  if (!auth.ok) return { status: "error", message: auth.message };

  const parsed = eventFormSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: "Periksa kembali data acara.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("events").insert(toRow(parsed.data, auth.userId));
    if (error) {
      console.error("[createEvent]", error.message);
      return { status: "error", message: "Acara gagal disimpan. Coba lagi." };
    }
  } catch (err) {
    console.error("[createEvent]", err);
    return { status: "error", message: "Terjadi kendala saat menghubungi server." };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin");
  return { status: "success", message: "Acara berhasil ditambahkan." };
}

export async function updateEvent(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Supabase belum dikonfigurasi." };
  }

  const auth = await requireSuperAdmin();
  if (!auth.ok) return { status: "error", message: auth.message };

  const parsed = eventFormSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: "Periksa kembali data acara.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("events")
      .update(toRow(parsed.data, auth.userId))
      .eq("id", id)
      .select("id");

    if (error) {
      console.error("[updateEvent]", error.message);
      return { status: "error", message: "Perubahan gagal disimpan. Coba lagi." };
    }
    if (!data || data.length === 0) {
      return { status: "error", message: "Acara tidak ditemukan atau sudah dihapus." };
    }
  } catch (err) {
    console.error("[updateEvent]", err);
    return { status: "error", message: "Terjadi kendala saat menghubungi server." };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin");
  return { status: "success", message: "Perubahan berhasil disimpan." };
}

export async function deleteEvent(id: string): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Supabase belum dikonfigurasi." };
  }

  const auth = await requireSuperAdmin();
  if (!auth.ok) return { status: "error", message: auth.message };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("events").delete().eq("id", id).select("id");

    if (error) {
      console.error("[deleteEvent]", error.message);
      return { status: "error", message: "Acara gagal dihapus. Coba lagi." };
    }
    if (!data || data.length === 0) {
      return { status: "error", message: "Acara tidak ditemukan atau sudah dihapus." };
    }
  } catch (err) {
    console.error("[deleteEvent]", err);
    return { status: "error", message: "Terjadi kendala saat menghubungi server." };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin");
  return { status: "success", message: "Acara berhasil dihapus." };
}
