/** URL dasar situs. Di produksi isi NEXT_PUBLIC_SITE_URL; jika kosong, dipakai localhost. */
export const SITE_NAME = "STEKOM Event Schedule";

export function getSiteUrl(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  try {
    return new URL(raw || "http://localhost:3000");
  } catch {
    return new URL("http://localhost:3000");
  }
}
