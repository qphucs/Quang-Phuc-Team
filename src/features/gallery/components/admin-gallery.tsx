"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Images, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toaster";
import { uploadFile } from "@/lib/upload";
import { unwrap } from "@/lib/result";
import { addGalleryAction, listGalleryAction, removeGalleryAction, updateGalleryDateAction } from "../actions";
import { dateInputValue } from "../format";

const MAX_PER_BATCH = 50;

/** Admin: add many photos at once, change a photo's date (for ordering), or remove it from the album. */
export function AdminGallery() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["gallery"],
    queryFn: async () => unwrap(await listGalleryAction({})),
  });
  const [busy, setBusy] = useState<string | null>(null);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ["gallery"] });

  async function onPick(list: FileList | null) {
    if (!list || list.length === 0) return;
    const picked = Array.from(list).slice(0, MAX_PER_BATCH);
    if (list.length > MAX_PER_BATCH) toast.info(`Chỉ nhận ${MAX_PER_BATCH} ảnh mỗi lần; các ảnh còn lại hãy chọn lại.`);
    try {
      const ids: string[] = [];
      for (let i = 0; i < picked.length; i += 1) {
        setBusy(`Đang tải ${i + 1}/${picked.length}…`);
        const uploaded = await uploadFile(picked[i], "image");
        ids.push(uploaded.id);
      }
      setBusy("Đang thêm vào album…");
      const result = unwrap(await addGalleryAction({ fileIds: ids }));
      toast.success(`Đã thêm ${result} ảnh vào album.`);
      refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thêm được ảnh.");
    } finally {
      setBusy(null);
    }
  }

  async function onDateChange(id: string, takenOn: string) {
    const result = await updateGalleryDateAction({ id, takenOn });
    if (result.ok) {
      toast.success("Đã đổi ngày ảnh.");
      refresh();
    } else toast.error(result.error.message);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 rounded-lg border border-glass-line bg-card p-4 shadow-card">
        <div>
          <p className="text-sm font-semibold text-ink">Thêm ảnh vào album</p>
          <p className="text-caption text-muted">
            Chọn nhiều ảnh cùng lúc (tối đa {MAX_PER_BATCH} ảnh mỗi lần, mỗi ảnh tối đa 10 MB).
          </p>
        </div>
        <label className="inline-flex w-fit cursor-pointer">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            disabled={busy !== null}
            onChange={(event) => {
              void onPick(event.target.files);
              event.target.value = "";
            }}
          />
          <span className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-button font-semibold text-night">
            <ImagePlus className="size-5" aria-hidden />
            {busy ?? "Chọn ảnh"}
          </span>
        </label>
      </div>

      {query.isPending ? (
        <Skeleton className="h-64 w-full rounded-lg" />
      ) : query.isError ? (
        <p className="text-sm text-danger-ink">{query.error.message}</p>
      ) : query.data.length === 0 ? (
        <EmptyState icon={Images} text="Album chưa có ảnh nào." />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {query.data.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-2 rounded-lg border border-glass-line bg-card p-2 shadow-card"
            >
              <div className="aspect-square overflow-hidden rounded-md bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element -- our own file route */}
                <img src={`/api/files/${item.fileId}`} alt="" loading="lazy" className="size-full object-cover" />
              </div>
              <label className="flex flex-col gap-1 text-caption text-muted">
                Ngày hiển thị
                <Input
                  type="date"
                  defaultValue={dateInputValue(item.takenAt)}
                  onChange={(event) => {
                    if (event.target.value) void onDateChange(item.id, event.target.value);
                  }}
                />
              </label>
              <Button variant="danger" size="sm" onClick={() => setRemoveId(item.id)}>
                <Trash2 aria-hidden />
                Xóa khỏi album
              </Button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmSheet
        open={removeId !== null}
        onOpenChange={(open) => !open && setRemoveId(null)}
        title="Xóa ảnh khỏi album?"
        description="Ảnh sẽ biến mất khỏi Tư liệu quý. File vẫn được giữ lại trên hệ thống."
        confirmLabel="Xóa"
        danger
        onConfirm={async () => {
          if (!removeId) return { ok: false };
          const result = await removeGalleryAction({ id: removeId });
          if (result.ok) {
            setRemoveId(null);
            refresh();
            return { ok: true };
          }
          return { ok: false, message: result.error.message };
        }}
      />
    </div>
  );
}
