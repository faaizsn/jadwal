"use client";

import { useId, useState } from "react";
import { ChevronDown, Clock, MapPin, Mic } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatWibTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { EventRow } from "@/types/database";

export function EventCard({ event }: { event: EventRow }) {
  const [open, setOpen] = useState(false);
  const detailId = useId();

  return (
    <article className="rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:gap-6">
        <div className="flex shrink-0 items-center gap-2 text-sm font-medium text-muted-foreground sm:w-40 sm:flex-col sm:items-start sm:gap-1">
          <span className="inline-flex items-center gap-1.5 tabular-nums text-foreground">
            <Clock className="size-4" aria-hidden="true" />
            {formatWibTime(event.starts_at)} – {formatWibTime(event.ends_at)}
          </span>
          <span className="text-xs">WIB</span>
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <Badge variant="accent">{event.category}</Badge>
          <h3 className="text-base font-semibold leading-snug sm:text-lg">{event.title}</h3>
          <div className="flex flex-col gap-1 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden="true" />
              {event.location}
            </span>
            {event.speaker ? (
              <span className="inline-flex items-center gap-1.5">
                <Mic className="size-4" aria-hidden="true" />
                {event.speaker}
              </span>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={detailId}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex shrink-0 items-center gap-1 self-start rounded-md px-2 py-1 text-sm font-medium text-primary hover:bg-accent cursor-pointer focus-visible:outline-2 focus-visible:outline-ring"
        >
          {open ? "Tutup" : "Lihat detail"}
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden="true" />
        </button>
      </div>

      {open ? (
        <div id={detailId} className="space-y-2 border-t px-5 py-4 text-sm">
          <p className="text-muted-foreground">
            {event.description || "Belum ada deskripsi untuk acara ini."}
          </p>
          <p className="text-xs text-muted-foreground">
            Berakhir pukul {formatWibTime(event.ends_at)} WIB
          </p>
        </div>
      ) : null}
    </article>
  );
}
