import { Check } from "lucide-react";

const benefits = [
  "Tidak perlu mencari pengumuman di banyak tempat, semua jadwal ada di satu halaman.",
  "Waktu selalu tampil dalam WIB, sehingga tidak ada kebingungan zona waktu.",
  "Perubahan jadwal dari panitia langsung terlihat tanpa perlu memuat ulang manual.",
  "Filter dan pencarian membantu Anda fokus pada acara yang relevan.",
  "Jadwal dapat dilihat tanpa perlu masuk akun.",
  "Tampilan konsisten di ponsel, tablet, dan komputer.",
];

export function Benefits() {
  return (
    <section id="manfaat" className="scroll-mt-20 bg-background">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
        <div className="space-y-5">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Mengapa memakai jadwal ini?</h2>
          <p className="max-w-md leading-relaxed text-muted-foreground">
            Dibuat untuk mahasiswa dan dosen agar tidak ada lagi acara yang terlewat.
          </p>
        </div>

        <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {benefits.map((item) => (
            <li key={item} className="flex gap-3">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="size-3.5" aria-hidden="true" />
              </span>
              <span className="text-sm leading-relaxed text-muted-foreground">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
