"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { ActionState } from "@/lib/action-state";

const credentialsSchema = z.object({
  email: z.string().trim().email("Format email tidak valid.").max(254),
  password: z.string().min(8, "Kata sandi minimal 8 karakter.").max(72),
  full_name: z.string().trim().max(120).optional().default(""),
  mode: z.enum(["signin", "signup"]),
  next: z
    .string()
    .optional()
    .default("/")
    // Hanya izinkan path internal untuk mencegah open redirect.
    .transform((value) => (value.startsWith("/") && !value.startsWith("//") ? value : "/")),
});

export async function authenticate(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message: "Supabase belum dikonfigurasi. Hubungi administrator untuk mengisi environment variables.",
    };
  }

  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    full_name: formData.get("full_name") ?? "",
    mode: formData.get("mode"),
    next: formData.get("next") ?? "/",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
    }
    return { status: "error", message: "Periksa kembali data yang Anda isi.", fieldErrors };
  }

  const { email, password, full_name, mode, next } = parsed.data;
  const supabase = await createClient();

  if (mode === "signup") {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name } },
    });
    if (error) {
      return { status: "error", message: translateAuthError(error.message) };
    }
    // Jika konfirmasi email aktif, session belum dibuat.
    if (!data.session) {
      return {
        status: "success",
        message: "Akun dibuat. Periksa email Anda untuk konfirmasi, lalu masuk.",
      };
    }
    redirect(next);
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { status: "error", message: translateAuthError(error.message) };
  }
  redirect(next);
}

export async function signOut(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) return "Email atau kata sandi salah.";
  if (lower.includes("already registered") || lower.includes("already been registered")) {
    return "Email ini sudah terdaftar. Silakan masuk.";
  }
  if (lower.includes("email not confirmed")) return "Email belum dikonfirmasi. Periksa kotak masuk Anda.";
  if (lower.includes("rate limit")) return "Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.";
  if (lower.includes("password")) return "Kata sandi tidak memenuhi ketentuan.";
  return "Autentikasi gagal. Coba lagi beberapa saat.";
}
