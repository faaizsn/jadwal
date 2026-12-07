import Link from "next/link";
import { ArrowRight, CalendarDays, Mic, MapPin, Search, SlidersHorizontal, Smartphone } from "lucide-react";

const features = [
  { icon: Search, title: "Pencarian cepat", description: "Temukan acara berdasarkan judul, pembicara, atau lokasi." },
  { icon: SlidersHorizontal, title: "Filter tanggal", description: "Pilih satu hari untuk melihat agenda yang relevan." },
  { icon: CalendarDays, title: "Jadwal per hari", description: "Acara dikelompokkan rapi berdasarkan tanggal kegiatan." },
  { icon: MapPin, title: "Lokasi jelas", description: "Setiap acara mencantumkan lokasi untuk memudahkan hadir." },
  { icon: Mic, title: "Info pembicara", description: "Ketahui siapa pembicara di setiap sesi yang akan berlangsung." },
  { icon: Smartphone, title: "Ramah ponsel", description: "Tampilan menyesuaikan layar, dari ponsel hingga desktop." },
];

export function Features() {
  return (
    <section id="fitur" className="scroll-mt-20 bg-primary text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:items-start">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Fitur utama</h2>
            <p className="max-w-sm leading-relaxed text-primary-foreground/80">
              Semua yang dibutuhkan untuk mengikuti kegiatan kampus, dalam satu halaman yang sederhana.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <Link
                key={title}
                href="/#jadwal"
                className="group flex flex-col rounded-2xl bg-card p-5 text-card-foreground shadow-lg transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
              >
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  Buka jadwal
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
