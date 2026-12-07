import Link from "next/link";
import { CalendarDays, LogIn, LogOut, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth";
import { signOut } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { MobileNav, type NavLink } from "@/components/mobile-nav";

const navLinks: NavLink[] = [
  { href: "/#fitur", label: "Fitur" },
  { href: "/#manfaat", label: "Manfaat" },
  { href: "/#jadwal", label: "Jadwal" },
];

export async function SiteHeader() {
  const session = await getSession();

  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <CalendarDays className="size-5" aria-hidden="true" />
          </span>
          <span>
            STEKOM<span className="text-primary"> Schedule</span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="transition-colors hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {session?.isSuperAdmin ? (
            <Button asChild variant="ghost" size="sm" className="rounded-lg">
              <Link href="/admin">
                <ShieldCheck aria-hidden="true" />
                <span className="hidden sm:inline">Kelola Acara</span>
              </Link>
            </Button>
          ) : null}

          {session ? (
            <form action={signOut}>
              <Button type="submit" variant="outline" size="sm" className="rounded-lg">
                <LogOut aria-hidden="true" />
                <span className="hidden sm:inline">Keluar</span>
              </Button>
            </form>
          ) : (
            <Button asChild size="sm" className="rounded-lg px-4">
              <Link href="/login">
                <LogIn aria-hidden="true" />
                Masuk
              </Link>
            </Button>
          )}

          <MobileNav links={navLinks} />
        </div>
      </div>
    </header>
  );
}
