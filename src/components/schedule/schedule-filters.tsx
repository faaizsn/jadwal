"use client";

import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  q: string;
  day: string;
  category: string;
  days: { value: string; label: string }[];
  categories: string[];
};

const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm shadow-sm focus-visible:outline-2 focus-visible:outline-ring cursor-pointer";

/** Filter berbasis URL: setiap perubahan langsung diterapkan tanpa tombol kirim. */
export function ScheduleFilters({ q, day, category, days, categories }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const hasFilter = q !== "" || day !== "" || category !== "";

  const apply = () => {
    if (!formRef.current) return;
    const data = new FormData(formRef.current);
    const params = new URLSearchParams();
    for (const [key, value] of data.entries()) {
      if (typeof value === "string" && value.trim()) params.set(key, value.trim());
    }
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/?${qs}#jadwal` : "/#jadwal", { scroll: false });
    });
  };

  const reset = () => {
    if (timer.current) clearTimeout(timer.current);
    if (inputRef.current) inputRef.current.value = "";
    startTransition(() => {
      router.push("/#jadwal", { scroll: false });
    });
  };

  const applyDebounced = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(apply, 350);
  };

  return (
    <form
      ref={formRef}
      role="search"
      aria-label="Saring jadwal acara"
      onSubmit={(event) => {
        event.preventDefault();
        if (timer.current) clearTimeout(timer.current);
        apply();
      }}
      className="grid gap-3 rounded-xl border bg-card p-4 shadow-sm sm:grid-cols-[1fr_auto_auto_auto] sm:items-end"
    >
      <div className="space-y-1.5">
        <Label htmlFor="q">Cari acara</Label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            ref={inputRef}
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Judul, pembicara, atau lokasi"
            className="pl-9"
            maxLength={100}
            onChange={applyDebounced}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="day">Tanggal</Label>
        <select key={`day-${day}`} id="day" name="day" defaultValue={day} className={`${selectClass} sm:w-48`} onChange={apply}>
          <option value="">Semua tanggal</option>
          {days.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="category">Kategori</Label>
        <select key={`category-${category}`} id="category" name="category" defaultValue={category} className={`${selectClass} sm:w-44`} onChange={apply}>
          <option value="">Semua kategori</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        {pending ? <Loader2 className="size-4 animate-spin text-muted-foreground" aria-label="Memuat" /> : null}
        {hasFilter ? (
          <Button type="button" variant="ghost" size="sm" className="rounded-lg" onClick={reset}>
            <X aria-hidden="true" />
            Reset
          </Button>
        ) : null}
      </div>
    </form>
  );
}
