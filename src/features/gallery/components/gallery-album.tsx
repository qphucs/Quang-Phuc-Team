"use client";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Download, Images, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { unwrap } from "@/lib/result";
import { listGalleryAction } from "../actions";
import { groupByMonth } from "../format";

/** Public album: month sections, tap a photo to view it, download button on each. */
export function GalleryAlbum() {
  const query = useQuery({
    queryKey: ["gallery"],
    queryFn: async () => unwrap(await listGalleryAction({})),
  });
  const groups = useMemo(() => groupByMonth(query.data ?? []), [query.data]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const items = query.data ?? [];

  if (query.isPending) return <Skeleton className="h-64 w-full rounded-lg" />;
  if (query.isError) return <p className="text-sm text-danger-ink">{query.error.message}</p>;
  if (items.length === 0) return <EmptyState icon={Images} text="Album chưa có ảnh nào." />;

  // Index of each group's first photo in the flat list, so the lightbox can step through all photos.
  const starts = groups.map((_, gi) => groups.slice(0, gi).reduce((sum, g) => sum + g.items.length, 0));
  return (
    <div className="flex flex-col gap-6">
      {groups.map((group, gi) => {
        const start = starts[gi];
        return (
          <section key={group.label} className="flex flex-col gap-2.5">
            <h2 className="text-h3 font-semibold text-ink">{group.label}</h2>
            <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-6">
              {group.items.map((item, i) => (
                <li key={item.id} className="relative aspect-square overflow-hidden rounded-md bg-surface">
                  <button
                    type="button"
                    className="size-full"
                    aria-label="Xem ảnh"
                    onClick={() => setOpenIndex(start + i)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- our own file route */}
                    <img
                      src={`/api/files/${item.fileId}`}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-200 active:scale-[0.98]"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {openIndex !== null ? (
        <Lightbox items={items} index={openIndex} onIndexChange={setOpenIndex} onClose={() => setOpenIndex(null)} />
      ) : null}
    </div>
  );
}

function Lightbox({
  items,
  index,
  onIndexChange,
  onClose,
}: {
  items: { id: string; fileId: string }[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}) {
  const current = items[index];
  const last = items.length - 1;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight" && index < last) onIndexChange(index + 1);
      if (event.key === "ArrowLeft" && index > 0) onIndexChange(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, last, onClose, onIndexChange]);

  // Portal to <body>: the app's <main> and sidebar create stacking contexts that would sit above a nested overlay.
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Xem ảnh" className="fixed inset-0 z-50 flex flex-col bg-night/95">
      <div className="flex items-center justify-between gap-2 p-3">
        <span className="text-sm text-white/80">
          {index + 1} / {items.length}
        </span>
        <div className="flex items-center gap-2">
          <a
            href={`/api/files/${current.fileId}?download=1`}
            className="flex h-11 items-center gap-2 rounded-full bg-white/15 px-4 text-sm font-semibold text-white active:scale-95"
          >
            <Download className="size-5" aria-hidden />
            Tải về
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex size-11 items-center justify-center rounded-full bg-white/15 text-white active:scale-95"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- our own file route */}
        <img src={`/api/files/${current.fileId}`} alt="" className="max-h-full max-w-full object-contain" />
        {index > 0 ? (
          <button
            type="button"
            aria-label="Ảnh trước"
            onClick={() => onIndexChange(index - 1)}
            className="absolute left-2 flex size-11 items-center justify-center rounded-full bg-white/15 text-white active:scale-95"
          >
            <ChevronLeft className="size-6" aria-hidden />
          </button>
        ) : null}
        {index < last ? (
          <button
            type="button"
            aria-label="Ảnh sau"
            onClick={() => onIndexChange(index + 1)}
            className="absolute right-2 flex size-11 items-center justify-center rounded-full bg-white/15 text-white active:scale-95"
          >
            <ChevronRight className="size-6" aria-hidden />
          </button>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
