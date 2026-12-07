import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { ConfigNotice } from "@/components/config-notice";
import { LoginForm } from "@/components/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSession } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata = { title: "Masuk" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const next = rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";

  const session = await getSession();
  if (session) redirect(next);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          {!isSupabaseConfigured() ? <ConfigNotice /> : null}
          <Card>
            <CardHeader>
              <CardTitle>Masuk ke STEKOM Event Schedule</CardTitle>
              <CardDescription>Super Admin mengelola jadwal acara. Pengguna dapat melihat jadwal.</CardDescription>
            </CardHeader>
            <CardContent>
              <LoginForm next={next} />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
