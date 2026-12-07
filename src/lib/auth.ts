import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { ProfileRow } from "@/types/database";

export type SessionInfo = {
  userId: string;
  email: string | null;
  profile: ProfileRow | null;
  isSuperAdmin: boolean;
};

/** Mengembalikan sesi aktif beserta profil dan status Super Admin, atau null. */
export async function getSession(): Promise<SessionInfo | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) return null;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error("[getSession] profil", profileError.message);
    }

    return {
      userId: user.id,
      email: user.email ?? null,
      profile: profile ?? null,
      isSuperAdmin: profile?.role === "super_admin",
    };
  } catch (err) {
    console.error("[getSession]", err);
    return null;
  }
}

/**
 * Pemeriksaan wajib untuk setiap Server Action yang mengubah data.
 * RLS di database tetap menjadi penjaga utama; ini mencegah pesan error
 * yang membingungkan dan menghentikan proses lebih awal.
 */
export async function requireSuperAdmin(): Promise<
  { ok: true; userId: string } | { ok: false; message: string }
> {
  const session = await getSession();
  if (!session) {
    return { ok: false, message: "Sesi Anda telah berakhir. Silakan masuk kembali." };
  }
  if (!session.isSuperAdmin) {
    return { ok: false, message: "Anda tidak memiliki akses Super Admin." };
  }
  return { ok: true, userId: session.userId };
}
