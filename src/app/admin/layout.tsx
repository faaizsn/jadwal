import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getSession } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { ConfigNotice } from "@/components/config-notice";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
          <ConfigNotice />
        </main>
      </div>
    );
  }

  const session = await getSession();

  if (!session) redirect("/login?next=/admin");

  if (!session.isSuperAdmin) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-12">
          <Card className="w-full space-y-4 p-8 text-center">
            <ShieldAlert className="mx-auto size-10 text-destructive" aria-hidden="true" />
            <h1 className="text-xl font-semibold">Akses ditolak</h1>
            <p className="text-sm text-muted-foreground">
              Halaman ini hanya untuk Super Admin. Hubungi administrator jika Anda seharusnya memiliki akses.
            </p>
            <Button asChild variant="outline">
              <Link href="/">Kembali ke jadwal</Link>
            </Button>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
