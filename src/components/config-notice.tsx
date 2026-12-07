import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

/** Ditampilkan ketika kredensial Supabase belum diisi. Aplikasi tetap tampil, tetapi data tidak dapat dimuat. */
export function ConfigNotice() {
  return (
    <Alert variant="warning" className="pl-10">
      <AlertTriangle aria-hidden="true" />
      <AlertTitle>Status: BLOCKED — konfigurasi Supabase belum lengkap</AlertTitle>
      <AlertDescription>
        Isi <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
        <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di <code className="font-mono text-xs">.env.local</code>{" "}
        (atau di Vercel), lalu jalankan migration SQL di folder <code className="font-mono text-xs">supabase/migrations</code>.
        Lihat README untuk langkah lengkap.
      </AlertDescription>
    </Alert>
  );
}
