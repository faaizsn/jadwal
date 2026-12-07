# STEKOM Event Schedule

Website jadwal acara STEKOM. Pengunjung dapat melihat agenda, mencari, dan menyaring acara. Super Admin dapat menambah, mengubah, dan menghapus acara.

**Stack:** Next.js 16 (App Router) · TypeScript (strict) · Tailwind CSS 4 · komponen bergaya shadcn/ui (Radix UI) · Lucide React · Supabase (PostgreSQL + Auth) · Zod · Vercel

## Fitur

| Fitur | Pengunjung | User (terdaftar) | Super Admin |
| --- | :---: | :---: | :---: |
| Melihat jadwal acara (dikelompokkan per hari, WIB) | ✅ | ✅ | ✅ |
| Cari, filter tanggal dan kategori | ✅ | ✅ | ✅ |
| Masuk / daftar akun | ✅ | ✅ | ✅ |
| Tambah acara | – | – | ✅ |
| Ubah acara | – | – | ✅ |
| Hapus acara (dengan konfirmasi) | – | – | ✅ |

Keamanan berlapis: Row Level Security di database adalah penjaga utama. Server Actions dan `proxy` (route `/admin`) hanya menambah lapisan pertahanan.

## 1. Menjalankan secara lokal

```bash
npm install
cp .env.example .env.local   # lalu isi nilainya (lihat bagian 2)
npm run dev                  # http://localhost:3000
```

Tanpa kredensial Supabase, aplikasi tetap berjalan dan menampilkan status **BLOCKED** dengan petunjuk konfigurasi. Data tidak akan dimuat sampai kredensial diisi.

## 2. Konfigurasi Supabase (langkah manual)

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **Project Settings → API**, lalu salin:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / publishable key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   
   > ⚠️ Jangan pernah memasukkan **service_role key** ke project ini atau ke variabel `NEXT_PUBLIC_*`.
3. Buka **SQL Editor → New query**, tempel isi file `supabase/migrations/20261207000000_init_stekom_event_schedule.sql`, lalu **Run**. Skrip ini aman dijalankan ulang.
4. Buka **Authentication → Providers → Email** dan tentukan kebijakan konfirmasi email sesuai kebutuhan. Jika konfirmasi aktif, pengguna baru harus mengklik tautan di email sebelum bisa masuk.
5. Daftarkan akun Super Admin melalui halaman `/login` (tab **Daftar**), lalu jadikan akun itu Super Admin dengan SQL berikut (ganti emailnya):

   ```sql
   update public.profiles
   set role = 'super_admin'
   where id = (select id from auth.users where email = 'admin@contoh.ac.id');
   ```

   Ini langkah manual sekali saja. Role tidak dapat dinaikkan dari aplikasi, sehingga pengguna biasa tidak bisa menjadikan dirinya admin.

## 3. Deploy ke Vercel

1. Push repository ke GitHub (file `.env*` sudah diabaikan oleh Git; hanya `.env.example` yang ikut).
2. Di Vercel: **Add New → Project**, pilih repository, lalu **Deploy** dengan pengaturan default (Framework: Next.js).
3. Tambahkan environment variables di **Project → Settings → Environment Variables** (untuk Production, Preview, dan Development):

   | Nama | Wajib | Keterangan |
   | --- | :---: | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | ✅ | URL project Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Anon / publishable key |
   | `NEXT_PUBLIC_SITE_URL` | opsional | Domain produksi, mis. `https://jadwal.stekom.ac.id` |

4. Setelah mengubah environment variables, lakukan **Redeploy**.
5. Di Supabase **Authentication → URL Configuration**, isi **Site URL** dengan domain Vercel Anda dan tambahkan ke **Redirect URLs**. Ini diperlukan agar tautan konfirmasi email mengarah ke situs yang benar.

## 4. Struktur project

```
src/
├─ app/
│  ├─ layout.tsx                  # Layout global (bahasa Indonesia, metadata)
│  ├─ page.tsx                    # Jadwal publik (cari, filter, dikelompokkan per hari)
│  ├─ login/                      # Masuk & daftar (page.tsx, actions.ts)
│  ├─ admin/                      # Area Super Admin (layout guard, daftar, tambah, ubah)
│  ├─ loading.tsx, error.tsx, not-found.tsx
├─ components/
│  ├─ ui/                         # Primitif UI (gaya shadcn/ui di atas Radix)
│  ├─ schedule/                   # Kartu acara & filter
│  ├─ admin/                      # Form acara & tombol hapus
│  └─ site-header.tsx, config-notice.tsx, login-form.tsx
├─ lib/
│  ├─ env.ts                      # Validasi environment variables (tidak melempar error saat build)
│  ├─ supabase/                   # Client browser & server
│  ├─ auth.ts                     # getSession, requireSuperAdmin
│  ├─ data/events.ts              # Query data (dengan penanganan error)
│  ├─ validations/event.ts        # Skema Zod + konversi waktu WIB
│  └─ format.ts                   # Format tanggal/waktu (Asia/Jakarta)
├─ types/database.ts              # Tipe database (selaras dengan migration)
└─ proxy.ts                       # Penyegaran sesi + proteksi /admin (Next.js 16)
supabase/migrations/              # Skema SQL, tabel, RLS, trigger
```

## 5. Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server development |
| `npm run typecheck` | Pemeriksaan tipe TypeScript (`tsc --noEmit`) |
| `npm run lint` | ESLint |
| `npm run build` | Production build |
| `npm run check` | Typecheck + lint + build sekaligus, jalankan ini sebelum deploy |
| `npm start` | Menjalankan hasil build |

Versi Node.js minimal **20.9.0** (tercantum di `engines`).

## 6. Checklist sebelum deploy

- [ ] `npm run check` berhasil.
- [ ] Migration SQL sudah dijalankan di Supabase (aman dijalankan ulang).
- [ ] Environment variables sudah diisi di Vercel untuk Production dan Preview.
- [ ] Site URL dan Redirect URLs di Supabase sudah mengarah ke domain Vercel.
- [ ] Akun Super Admin sudah dibuat dan role-nya sudah diubah lewat SQL.
- [ ] Alur uji manual: masuk, tambah acara, ubah, hapus, lalu cek tampilan di `/` sebagai pengunjung.
- [ ] Buka situs di ponsel dan komputer.

Header keamanan (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`) sudah diatur di `next.config.ts`.

## 7. Catatan teknis

- **Zona waktu:** Semua acara ditampilkan dan diinput dalam **WIB (Asia/Jakarta, UTC+07:00)** dan disimpan sebagai `timestamptz`.
- **Halaman dinamis:** Halaman jadwal dan area admin di-render saat permintaan (`force-dynamic`) agar perubahan admin langsung tampil.
- **Komponen UI:** Komponen dibuat dengan gaya dan API shadcn/ui di atas Radix UI. Ini disengaja karena registry `ui.shadcn.com` tidak dapat diakses saat pembangunan. Jika ingin menambah komponen shadcn resmi nanti, jalankan `npx shadcn@latest add <nama>` dari lingkungan yang bisa mengakses registry tersebut.
- **Font:** Memakai font sistem agar build tidak bergantung pada akses ke Google Fonts.
- **Interaktivitas:** Filter tanggal dan kategori diterapkan langsung lewat URL (dapat dibagikan). Pencarian diterapkan setelah jeda mengetik. Kartu acara dapat dibuka untuk melihat detail.
