import type { Metadata } from "next";
import { AdminGallery } from "@/features/gallery/components/admin-gallery";

export const metadata: Metadata = { title: "Tư liệu quý" };

export default function AdminGalleryPage() {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-h1 font-bold">Tư liệu quý</h1>
        <p className="mt-1 text-sm text-body">Thêm, đổi ngày hoặc xóa ảnh trong album.</p>
      </div>
      <AdminGallery />
    </div>
  );
}
