import type { Metadata } from "next";
import { GalleryAlbum } from "@/features/gallery/components/gallery-album";

export const metadata: Metadata = { title: "Tư liệu quý" };

export default function GalleryPage() {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-h1 font-bold">Tư liệu quý</h1>
        <p className="mt-1 text-sm text-body">Album ảnh edit của team. Chạm vào ảnh để xem và tải về.</p>
      </div>
      <GalleryAlbum />
    </div>
  );
}
